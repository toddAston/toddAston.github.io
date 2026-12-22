If your Stripe webhook handler routes `mode: "payment"` Checkout events into `PaymentIntent` fulfillment, or branches on `payment_intent != null` to separate one-time purchases from subscriptions, abandoned tabs will break your webhook pipeline: Stripe sends `checkout.session.expired` with `mode: "payment"`, `payment_status: "unpaid"`, and `payment_intent: null`.

While wiring prepaid compute credits around our repository-preparation workers, three billing and isolation bugs surfaced back-to-back (`commits 93cd4ee6`, `3156ec83`, and `284208a0`):

1. Null-intent expiration (`93cd4ee6`): When a user opens a one-time Checkout Session and closes the tab, it expires up to 24 hours later before any `PaymentIntent` is created. Routing all `checkout.session.*` events with `mode == "payment"` into payment-intent fulfillment crashed on `payment_intent: null`, while falling through to `_admit()` failed a `checkout_mode == "subscription"` check. Fix: exclude `checkout.session.expired` from payment-intent fulfillment and reconcile expirations against saved `checkout_operations` (`SELECT ... FOR UPDATE`) via `metadata["portal_operation_id"]` with `payment_intent` nullable.
2. Stripe keys on compute workers (`3156ec83`): Untrusted repo-preparation workers originally booted the full FastAPI `create_app()`, requiring Stripe secrets in worker memory just to start. Splitting `create_worker_app()` decoupled internal Postgres quote verification from Stripe Checkout and webhook credentials.
3. The 10-second rolling deploy tariff race (`284208a0`): Rotating to a new pricing tariff rejected jobs paid 10 seconds earlier under the outgoing revision (`PricingUnavailable("Preparation allowance changed")`). Adding a bounded `retained_paid_policies` window (up to 8 hash-pinned historical policy tuples) kept new quotes on the primary tariff while honoring in-flight paid quotes across rolling deploys.

Takeaways:
1. Test `checkout.session.expired` with `mode: "payment"` and `payment_intent: null`.
2. Strip payment-provider secrets out of background compute workers (`create_worker_app`).
3. Carry an N-1 `retained_paid_policies` list across pricing deploys.
