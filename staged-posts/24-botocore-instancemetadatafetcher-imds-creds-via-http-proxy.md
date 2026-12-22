---
title: "AWS Python Trap: botocore InstanceMetadataFetcher(env={}) Still Routes IMDSv2 Credentials Through Http_Proxy"
slug: "botocore-instancemetadatafetcher-imds-creds-via-http-proxy"
scarId: "SCAR-23"
pubDate: "2027-01-09"
kind: "field-note"
pillar: "Cloud, Billing & AppSec"
summary: "Passing env={} to botocore's InstanceMetadataFetcher does not disable URLLib3Session proxy inheritance, and exact-case HTTP_PROXY checks on Linux miss mixed-case Http_Proxy, routing 169.254.169.254 credentials over outbound proxies."
headlineMetric: "InstanceMetadataFetcher(env={}) still leaks 169.254.169.254 IMDSv2 credentials via mixed-case Http_Proxy"
provenance: "fibby-api.git commit a12110c (deployment/finite_worker_host.py)"
featured: false
---

Passing `env={}` to `botocore.utils.InstanceMetadataFetcher` looks like the textbook way to isolate EC2 IMDSv2 credential lookups (`169.254.169.254`) from inherited environment variables. It does not isolate proxy resolution at all, and pairing it with an exact-case `HTTP_PROXY` / `http_proxy` guard on Linux leaves a hole wide enough to route temporary IAM role credentials straight through a mixed-case `Http_Proxy`.

We hit this while hardening an EC2 finite-worker host bootstrapper (`deployment/finite_worker_host.py`, commit `a12110c`) designed to fetch frozen IMDSv2 host credentials, verify STS account and role identity, and reject every ambient AWS config or outbound proxy.

The original startup guard looked thorough in review:

```python
for name in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY",
             "http_proxy", "https_proxy", "all_proxy"):
    require(not os.environ.get(name))

source = InstanceMetadataProvider(
    InstanceMetadataFetcher(
        timeout=2, num_attempts=1, env={}, config={"ec2_metadata_v1_disabled": True}
    )
)
```

Two library behaviors combined to defeat both defenses simultaneously:

1. **`env={}` only isolates metadata config flags, not HTTP transport.** Inside `InstanceMetadataFetcher`, `botocore` uses the passed `env` mapping for metadata toggle checks (such as `AWS_EC2_METADATA_DISABLED`), then constructs its internal `URLLib3Session` without passing `proxies={}`. When `URLLib3Session` sends requests, its proxy helper falls back to Python's standard environment proxy scanner against the live `os.environ`.
2. **Linux `os.environ` is case-sensitive, while Python's proxy scanner is case-insensitive.** On Linux, checking exact uppercase `"HTTP_PROXY"` and lowercase `"http_proxy"` completely misses `"Http_Proxy"`. Python's `urllib.request.getproxies_environment()`, however, lowercases every environment key ending in `_proxy`. An inherited `Http_Proxy=http://...` bypassed the startup assertion and caused `URLLib3Session` to forward both the IMDSv2 session-token `PUT` and the temporary IAM credential `GET` for `169.254.169.254` through the proxy.

Because `botocore` provides no public session-injection parameter on `InstanceMetadataFetcher`, commit `a12110c` closed both vectors by scanning `os.environ` case-insensitively and replacing `fetcher._session` with an explicit `URLLib3Session(timeout=2, proxies={})` before loading credentials:

```python
for name, value in os.environ.items():
    if name.lower() in {"http_proxy", "https_proxy", "all_proxy"}:
        require(not value)

fetcher = InstanceMetadataFetcher(
    timeout=2, num_attempts=1, env={}, config={"ec2_metadata_v1_disabled": True}
)
fetcher._session.close()
fetcher._session = URLLib3Session(timeout=2, proxies={})
try:
    credentials = InstanceMetadataProvider(fetcher).load()
    require(credentials is not None)
    fixed = credentials.get_frozen_credentials()
finally:
    fetcher._session.close()
```

We then bound `fixed` onto an isolated `botocore` session with `config_file` and `credentials_file` pointed at `/dev/null`, and added a unit test (`test_mixed_case_proxy_rejected_before_real_imds_constructor`) pinned against our installed `botocore` version so any upstream rename of the private `_session` attribute fails CI immediately.

## Takeaways

1. **Normalize environment variable names with `key.lower()` in security guards.** Case-sensitive exact lookups on POSIX miss mixed-case `Http_Proxy` variables that Python's `urllib` and `requests` honor case-insensitively.
2. **Never assume `env={}` on a high-level SDK helper isolates its underlying socket session.** Inspect how `URLLib3Session` is instantiated and pass `proxies={}` explicitly for link-local `169.254.169.254` calls.
3. **Freeze IMDSv2 credentials once and close the metadata transport.** Extract `get_frozen_credentials()` inside a `try / finally` block so no background refresh path stays open.
