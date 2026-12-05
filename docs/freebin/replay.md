# Replay and forwarding

Expand a capture in the inspector and choose an allowed HTTPS destination. Edit the method, path, query, headers, or body before sending it. Each attempt is recorded separately; the original capture is preserved.



Source: [Freebin API documentation](https://freebin.org/docs) and [Freebin quickstart](https://github.com/corridora/freebin/blob/main/QUICKSTART.md).

## Delivery and attempt history

Automatic forwarding is best-effort: one destination per bin, a 10-second timeout, no redirects, and no retries. Up to five AND conditions select which captures to forward; an empty condition list forwards every new capture. Manual forwarding bypasses these conditions. Each forwarded capture has separate pending, delivered, or failed attempt history with destination, response code, error, latency, and timestamps; the request-level fields summarize the latest result. The original path and query are appended to the configured base URL. Credential-like headers are stripped by default and may be retained with a per-bin allowlist. Authorization, transport-control headers, selected source-address headers, and trace propagation headers are always removed.

Replay attempts preserve the original capture and store the effective edited request plus its result separately. Replay history shares the account retention budget; oldest replay attempts are evicted before captured requests. Replay uses a 10-second timeout, does not follow redirects, and strips authorization, cookies, credential-like headers, hop-by-hop headers, selected source-address headers, and trace propagation headers.

CLI [local forwarding](cli.md) runs on your own machine and can reach localhost. Worker replay and automatic forwarding use the deployment’s public HTTPS destination policy.
