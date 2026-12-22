---
title: "Stripe checkout.session.expired Sends payment_intent: null, Plus Two More Agent Billing Scars"
slug: "stripe-checkout-session-expired-null-payment-intent"
scarId: "SCAR-29"
pubDate: "2027-01-15"
kind: "field-note"
pillar: "Cloud, Billing & AppSec"
summary: "Abandoned one-time Stripe Checkout Sessions fire checkout.session.expired with mode='payment' and payment_intent=null, breaking naive webhook routers alongside worker credential coupling and rolling tariff deploys."
headlineMetric: "Abandoned prepaid Stripe sessions fire checkout.session.expired with mode='payment' and payment_intent=null + 10-second rolling deploy tariff rejections"
provenance: "Customer billing portal commits 93cd4ee6, 3156ec83, c6f52983, and 284208a0"
featured: false
---

If your Stripe webhook router branches on `payment_intent != null` to separate one-time prepaid top-ups from subscriptions, or routes every `mode == "payment"` Checkout event into fulfillment logic that expects a `PaymentIntent`, abandoned tabs will break your webhook pipeline: Stripe fires `checkout.session.expired` with `mode: "payment"`, `payment_status: "unpaid"`, and `payment_intent: null`.

We hit three billing and worker-isolation edge cases back-to-back while wiring prepaid compute credits and subscriptions around autonomous repository-preparation jobs (`commits 93cd4ee6`, `3156ec83`, and `284208a0`).

## 1. The `checkout.session.expired` Null-Intent Crash (`93cd4ee6`)

In `billing_stripe_lifecycle.py`, our webhook dispatcher originally routed every `checkout.session.*` callback with `mode == "payment"` into `self.prepaid(raw_body, signature)`, while falling through to `_admit()` for subscription lifecycle observations:

```python
# Buggy router: sends checkout.session.expired (mode="payment", payment_intent=null)
# into prepaid payment-intent fulfillment!
if (
    event.get("type", "").startswith("checkout.session.")
    and event.get("data", {}).get("object", {}).get("mode") == "payment"
):
    return self.prepaid(raw_body, signature)
return self._admit(event, hashlib.sha256(raw_body).hexdigest())
```

When a customer completes a one-time top-up (`checkout.session.completed`), Stripe attaches a `pi_...` `PaymentIntent`. When a customer opens a one-time Checkout Session and closes the browser tab without submitting payment, the session expires up to 24 hours later, commonly *before* any `PaymentIntent` exists.

Routing `checkout.session.expired` into `self.prepaid()` failed because there was no `PaymentIntent` to reconcile. Letting it fall through to `_admit()` also failed because `_admit()` originally asserted `checkout_mode == "subscription"`.

The fix (`commit 93cd4ee6`) excluded `checkout.session.expired` from `self.prepaid()` and taught `_admit()` to lock the saved `checkout_operations` row (`SELECT ... FOR UPDATE`), bind via `metadata["portal_operation_id"]`, verify `status == "expired"` and `payment_status == "unpaid"`, allow `payment_intent` to be `None` (or strictly match `r"pi_[A-Za-z0-9]{1,240}"` when present), and transition the saved operation cleanly from `creating` or `open` to `expired`.

## 2. Keeping Stripe Keys Off Compute Workers (`3156ec83`)

Early on, background worker containers that prepared untrusted customer repositories imported the same FastAPI `create_app()` factory as the public billing API. Because `create_app()` initialized `payments_from_settings()`, every worker task needed Stripe API and webhook secrets in its environment just to boot, even though workers only needed to verify frozen SQL quotes and reserve ledger balances.

Commit `3156ec83` split out a dedicated `create_worker_app()` factory wired to `worker_finances_from_settings()`. The worker billing port can validate frozen allowances and record internal consumption in PostgreSQL, but has zero Checkout capabilities, zero webhook endpoints, and zero Stripe credentials in process memory.

## 3. The 10-Second Rolling Deploy Tariff Race (`284208a0`)

Every paid job froze its exact pricing terms (`PreparationPolicy`: policy revision, catalog revision, rate revision, and `aws_tariff_sha256`) at payment time. Before dispatch, the worker re-validated `asdict(self.policy) == funding["policy"]` so tampered or stale unfunded quotes could never run (`commit c6f52983`).

During a rolling tariff update from one pricing revision to the next, a customer paid under the outgoing revision 10 seconds before a freshly deployed worker picked up the job. Because the new worker only knew the new primary `paid_policy`, strict equality rejected an already-paid job with `PricingUnavailable("Preparation allowance changed")`.

Commit `284208a0` added a bounded `retained_paid_policies` array (up to 8 complete, hash-pinned `PreparationPolicy` entries with distinct `(revision, catalog_revision, rate_revision, aws_tariff_sha256)` identities) to the server-owned catalogue:

```python
policies = (primary,) + tuple(getattr(self.catalogue, "retained_policies", ()))
matches = sum(1 for p in unique_validated(policies) if canonical(asdict(p)) == canonical(funding["policy"]))
if matches != 1:
    raise PricingUnavailable("Preparation allowance changed")
```

New quotes always price against `primary`, while in-flight paid jobs settle seamlessly across rolling deploys.

## Practical Takeaways

1. **Test `checkout.session.expired` explicitly for `mode: "payment"` with `payment_intent: null`.** Correlate Checkout expirations via your own `metadata` operation ID on the Session object rather than assuming every `mode: "payment"` event carries a `pi_...` identifier.
2. **Split internal ledger ports from external payment-provider clients (`create_worker_app`).** Compute workers executing customer workloads should verify frozen database quotes without holding live `sk_live` or `whsec` credentials.
3. **Carry an N-1 `retained_paid_policies` window across pricing deploys.** Emit new quotes exclusively under the current primary tariff, but honor recently settled policy digests in workers so rolling deploys never strand paid requests.
