# Browser security checks

Enable **Advanced settings → General → Capture → Browser security checks**, then
open **Insights → Browser security checks** in the private result. Collection is
**off by default** and requires a compatible managed version 10 location.
API/library clients use `securityChecks: true`; CLI users pass `--securityChecks`.
The GitHub Action accepts `security-checks: 'true'` for these passive defaults.

The analyzer observes main-document navigation responses, requests, accepted
final-URL cookies and native CSP violation events. Optional DOM inventory runs
after native measurement. It sends no scan or advisory-provider requests, executes
no attack payloads, changes no response policies and starts no service workers.

## Response policies and cookies

- **Response policies:** review HTTP navigation, HSTS on HTTPS, MIME sniffing,
  enforced CSP, script-policy hints, framing, referrer and Permissions Policy.
  Raw policy values are used transiently and discarded before retention.
- **CSP parsing:** retain enforced/report-only policy counts separately. Combined
  policy lists and repeated fields are parsed as separate policies; duplicate
  directives use the first occurrence and receive a review hint. Parse/truncation
  outcomes stay explicit. Multiple enforced policies intersect; a permissive token
  in one policy does not prove the browser allows execution. Nonce/hash syntax is
  recognized only for a bounded heuristic, not an audit of cryptographic quality.
- **Cookies:** count accepted Secure, HttpOnly, SameSite and session attributes.
  Session-like names are used transiently as an HttpOnly review heuristic. Cookie
  purpose cannot be inferred reliably from its name, and some application/CSRF
  cookies require JavaScript access.
- **Mixed content:** report HTTP resource requests observed from HTTPS documents.
  Requests blocked or upgraded before observation may be absent.
- **CSP violations:** retain enforced/report-only counts separately. An enforced
  violation can indicate that protection worked; it is not proof of a defect.

These are bounded syntax/configuration hints, not full browser policy evaluators.
Header syntax, browser defaults, embedding needs and application context require
review. HSTS is assessed only on HTTPS responses; this is not a TLS audit.
[CSP policy semantics](https://www.w3.org/TR/CSP3/) ·
[HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security) ·
[Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy)

## Explicit optional checks

The general capture checkbox enables the passive defaults. API/library clients
can pass a structured object, or CLI users can supply optional JSON:

```sh
telescope --url https://example.com --securityChecks '{"allowedThirdPartyOrigins":["https://cdn.example.com"],"sri":true,"serviceWorkers":true,"storageKeyNames":["auth_token"],"suppressRules":["permissions-policy"]}'
```

| Option | Behavior and limits |
| --- | --- |
| `allowedThirdPartyOrigins` | At most 32 exact HTTP(S) origins, with no credentials, paths or wildcards. Compare observed non-navigation main-frame request origins with the current document origin and this list. An empty list flags every observed third-party origin; omission disables the check. This does not inspect all child-frame or worker traffic. |
| `sri: true` | Inspect up to 512 final-document external script/stylesheet elements. Count cross-origin elements with missing or unsupported integrity metadata. Recognize supported algorithm/encoding lengths; do not fetch resources, verify digests against bytes, prove CORS success or establish that the resource executed. |
| `serviceWorkers: true` | Count existing same-origin registrations and the final document's controller, up to 64 registrations. Read metadata without installing, starting, updating or unregistering workers. Presence alone is informational. |
| `storageKeyNames` | Match up to 32 explicitly selected exact names against at most 256 local/session storage keys. Names are at most 80 control-free characters. Never read stored values; inaccessible storage is partial. A name match does not establish a secret or its contents. |
| `suppressRules` | Up to 32 known rule IDs. Retain the original finding, fingerprint and suppression state in private exports. Suppression is a review preference, not a security result. Unknown IDs are rejected. |

SRI requires appropriate resource/CORS behavior in the application; metadata
presence alone is not verification. Service-worker support and storage access
depend on the browser and document context. Read each module's availability
alongside its counts: unselected/unavailable checks are not measured zero.
[SRI guidance](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity)

Optional inventory covers **the final document only**. Cookie sampling covers
**accepted cookies applicable to the actual final URL**, not rejected Set-Cookie
attempts or every earlier domain/path. Redirect and failed-navigation counts
remain visible; they do not establish full journey security coverage.

## Findings, suppressions and offline comparison

V2 findings contain a fixed rule, revision **2**, warning/info severity,
observed/heuristic confidence, navigation ordinal and count. Stable fingerprints
such as `security-v2:sri-missing` identify rule categories, not individual defects,
DOM elements or origin identities. Private Insights hides suppressed findings
initially; **Show suppressed findings** reveals them. Static private exports retain
all findings, including suppressions.

After building a source checkout, compare two authorized private JSON artifacts:

```sh
node packages/telescope/scripts/compareSecurityAudits.mjs BEFORE.json AFTER.json
```

Library clients can also import `readBrowserSecurityAudit` and
`compareBrowserSecurityAudits` from `@corridora/cross-browser-test.agent`.

Comparison requires v2, matching definitions/options and complete coverage.
Callers must choose comparable targets, browsers and journey states: the sidecar
contains no target identity and cannot verify those cohorts. It
lists added, changed, unchanged and **not observed** categories. Incompatible or
partial inputs return unavailable with exit code 2. A category not seen again is
not a proven fix: page state and observed traffic can differ. This is offline
comparison, not a hosted trend store or automatic regression alert.

## Bounds, overhead and privacy

`security-audit.json` retains at most **256 findings within 128 KiB**. Collection
is bounded to 64 navigation requests, eight concurrent header reads, 256 header
fields/64 KiB per response and one-second header/inventory/cookie deadlines.
Selected metadata/key enumeration is bounded too. Busy or destroyed renderers,
failed navigation, unsupported APIs and omissions stay partial/unavailable.

Collector accounting separates header-read wall time, deferred policy analysis
and post-measurement inventory. These are not measured page slowdown and are
never subtracted. Local off/on trials do not justify default-on collection or a
fleet performance guarantee.

The sidecar retains no cookie identities/values, raw policies, resource URLs,
source code or storage names/values. Its configuration includes counts, known
suppression IDs and a comparison fingerprint. That fingerprint is not a secrecy
or anonymity guarantee for guessable configurations. Structured execution options
and other capture artifacts keep their own privacy rules.

Marked CSP headers also disable derived CSP events/findings; marked Cookie or
Set-Cookie disables cookie sampling. Other marked policy fields withhold dependent
findings. Coverage stays partial rather than inventing a missing-policy result.

These artifacts are available only to authorized private result readers and are
excluded from public reports. Private ZIPs retain them. Legacy v1 remains readable;
known malformed v1/v2 fails ingestion/import, while bounded future v3+ stays opaque
in authorized exports. No findings does not establish application security.

Dependency/advisory scanning, authenticated role/session suites and active scanner
execution require separate features and target/execution scope. They are not
performed by this passive capture. Playwright supplies browser evidence; CBT owns
the rules and their limits.

[Capture configuration](run-configuration.md#general) · [Native timings](native-timings.md) ·
[Features](features.md)
