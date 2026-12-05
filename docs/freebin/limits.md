# Limits and retention

## Service limits

| Limit | Registered | Public demo |
| --- | --- | --- |
| Capture rate | 20 requests/second per user | 1 request/second by default |
| Request body | 1 MiB | 20 KiB by default |
| Retention | 5 MiB per account by default | 1 MiB by default |
| Bins | 5 per account | One configured demo bin |
| API keys | 5 active per account | Not applicable |
| List page | 1–100 requests or all; default 10 | 1–100 requests or all; default 10 |
| Fallback response fields | 500 UTF-8 bytes each for body, content type, and the JSON-serialized response headers | 500 UTF-8 bytes each for body, content type, and the JSON-serialized response headers |
| Conditional response rules | 5 enabled and 10 total per bin; 25 enabled and 50 total per account | Same per-bin limits |
| Rule payload | 8 KiB per normalized rule; up to 5 conditions | 8 KiB per normalized rule; up to 5 conditions |
| Portable configuration import | 320 KiB per JSON document; 10 imports/minute per bin | 320 KiB per JSON document; 10 imports/minute per bin |
| Replay and manual forwarding | 20 requests/second per account | 1 request/second |
| Browser bulk egress concurrency | 3 concurrent operations; cancellation is not supported | 3 concurrent operations; cancellation is not supported |

Storage and body sizes use binary units (1 KiB = 1,024 bytes; 1 MiB = 1,048,576 bytes). Public-demo quotas are deployment-configurable. Retention is byte-based across captures and replay history: the oldest replay attempts are evicted before captured requests when storage exceeds the allowance. There is no date-based cleanup. Rate-limited requests return `429`; capture bodies that exceed the body limit return `413`.

Automatic forwarding is best-effort: one destination per bin, a 10-second timeout, no redirects, and no retries. Up to five AND conditions select which captures to forward; an empty condition list forwards every new capture. Manual forwarding bypasses these conditions. Each forwarded capture has separate pending, delivered, or failed attempt history with destination, response code, error, latency, and timestamps; the request-level fields summarize the latest result. The original path and query are appended to the configured base URL. Credential-like headers are stripped by default and may be retained with a per-bin allowlist. Authorization, transport-control headers, selected source-address headers, and trace propagation headers are always removed.

Conditional responses evaluate up to five enabled rules in order and stop at the first match. Each rule supports up to five AND conditions over method, path, query, selected headers, and JSON or form body fields using equals, exists, contains, or glob. Rules cannot inspect authorization, proxy-authorization, or cookie headers. Compressed bodies are not evaluated by body conditions. Static responses may delay for up to five seconds.

Replay attempts preserve the original capture and store the effective edited request plus its result separately. Replay history shares the account retention budget; oldest replay attempts are evicted before captured requests. Replay uses a 10-second timeout, does not follow redirects, and strips authorization, cookies, credential-like headers, hop-by-hop headers, selected source-address headers, and trace propagation headers.

Source: [Freebin API documentation](https://freebin.org/docs) and [Freebin quickstart](https://github.com/corridora/freebin/blob/main/QUICKSTART.md).
