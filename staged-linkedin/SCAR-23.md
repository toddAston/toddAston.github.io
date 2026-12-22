If you pass `env={}` to `botocore`'s `InstanceMetadataFetcher` assuming it stops EC2 IMDSv2 credential requests (`169.254.169.254`) from routing through an HTTP proxy, it does not.

And if your Linux worker checks `HTTP_PROXY` and `http_proxy` at startup, mixed-case `Http_Proxy` slips right past your guard while Python's HTTP stack honors it anyway.

We caught this hardening an EC2 finite-worker host (`deployment/finite_worker_host.py`, commit `a12110c`) that fetches frozen IMDSv2 host-role credentials with ambient proxies forbidden.

Two library details collided:
1. `InstanceMetadataFetcher(..., env={})` only uses `env` for `botocore` metadata toggle checks—it constructs its internal `URLLib3Session` without `proxies={}`, falling back to Python's environment proxy scanner against live `os.environ`.
2. POSIX `os.environ` keys are case-sensitive (`"HTTP_PROXY"` and `"http_proxy"` miss `"Http_Proxy"`), whereas Python's `urllib.request.getproxies_environment()` lowercases every key ending in `_proxy`.

Commit `a12110c` closed both holes:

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
    fixed = InstanceMetadataProvider(fetcher).load().get_frozen_credentials()
finally:
    fetcher._session.close()
```

Takeaways for AWS Python services:
- Scan proxy environment variables case-insensitively (`name.lower()`) at worker startup.
- Never assume `env={}` on an SDK helper isolates its underlying `URLLib3Session`; inject `proxies={}` explicitly for `169.254.169.254` calls and test that `_session` seam against your pinned `botocore` version.
