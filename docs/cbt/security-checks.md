# Browser security checks

Enable **Advanced settings → General → Capture → Browser security checks** before
a test, then open **Insights → Browser security checks** in the private result.
It is off by default. API/library clients use `securityChecks: true`, the Telescope
CLI accepts `--securityChecks`, and the GitHub Action accepts
`security-checks: 'true'`.

The analyzer uses the observed main-document navigation responses, requests,
accepted cookie attributes at the final URL and browser CSP violation events.
It analyzes after native measurement and sends no extra scan requests, injects no
attack payloads and does not change response policies.

## Findings and evidence

- **Response policies:** review HTTP navigation, HSTS on HTTPS, MIME sniffing,
  enforced CSP, script-policy heuristics, framing restrictions, referrer policy
  and Permissions Policy. Checks use actual policy values without retaining them.
- **Cookies:** count Secure, HttpOnly, SameSite and session attributes without
  retaining cookie names or values. Session-like names are used only as an
  HttpOnly review heuristic; application or CSRF cookies may require JavaScript.
- **Mixed content:** report observed HTTP resource requests from HTTPS documents.
  Requests upgraded or blocked before the observer sees them may be absent.
- **CSP violations:** show enforced and report-only counts separately. Enforcement
  can be evidence that a policy worked; it is not proof of an exploitable defect.

Each finding has a fixed rule, warning/info severity, observed/heuristic confidence,
navigation ordinal, count and review guidance. An absent optional policy is not
automatically a vulnerability. Multiple policies, application embedding needs,
browser defaults and cookie purpose require contextual review. Report-Only CSP
does not enforce blocking. [CSP guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)

HSTS is assessed only on HTTPS responses. Referrer guidance accounts for explicit
policy values; modern browsers may already apply a restrictive default.
[HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security) ·
[Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy)

## Coverage and privacy

`security-audit.json` records coverage, omissions and at most 256 findings within
128 KiB. Collection is bounded to 64 observed navigation requests, header-read
windows and accepted-cookie samples. Observed redirects/setup navigations can be
included. Cookie checks cover accepted cookies applicable to the final URL, not
rejected Set-Cookie attempts or every path/domain previously visited. Marked
sensitive policy headers are not reintroduced through derived findings.

The artifact contains no cookie identities/values, raw header policies, source
text or target URLs. Other opted-in or existing capture artifacts retain their
own privacy rules. Security observations are available to authorized private
result readers and excluded from public report URLs. Private exports retain them.
Unavailable or partial evidence stays explicit, and no findings does not establish
that an application is secure.

These are passive configuration checks, not a vulnerability scanner, penetration
test, TLS audit, dependency scan, or authentication/authorization assessment.
Playwright supplies browser evidence; the rules and their limits belong to CBT.

[Capture configuration](run-configuration.md#general) · [Native timings](native-timings.md) ·
[Features](features.md)
