# Bulk testing

Bulk submissions and individual bulk retries currently require a system
administrator signed in with a browser session. Organization-administrator roles
and API keys do not grant this permission. Unauthorized submissions return HTTP
403 before work or quota is reserved. Existing workspace progress, results and
cancellation remain available.

Submit **1–100 literal HTTP(S) URLs** with one configuration. Each URL becomes an
independent test with ordinary repetitions, repeat views, results and charges.
Bulk testing requires a registered account or authorized API key and uses the
selected Personal or organization workspace. The summary remains private even
when individual reports are public.

## Use the browser form

Select a managed location and configure the starting URL. Under **Advanced
settings → Bulk testing**, select **Use bulk queue** and enter additional URLs,
one per line. Blank lines are ignored. The starting URL counts toward the 100
URL limit. Duplicates remain separately charged tests unless you choose
**Remove duplicate URLs**.

Every URL uses the same browser, location, viewport/emulated device, 1–10
repetitions, repeat-view setting, timeout, supported request/browser options and
sharing choice. Only the starting URL varies. Bulk does not support scripts,
endpoint login flows, parameters, URL templates, executable JavaScript custom
metrics, matrices or per-URL overrides. The form offers an explicit action to
clear incompatible journey settings.

For HTTP authentication, select **Use shared HTTP authentication** and enter the
username, password and permitted origin. A mixed-origin list requires an explicit
authentication origin. Credentials apply only to that origin, are protected in
private execution settings and are excluded from the bulk summary. This is not
an endpoint login or scripted authentication journey.

Review the URL count, units per URL, full-list estimate and current allowance.
Submission is disabled while allowance is unavailable or the estimate would
exhaust either finite daily or monthly balance. **Equal to the remaining balance
is rejected**, as is a larger amount. UI and API use the same message:

> This bulk test would exhaust your available runs or incur overages. Reduce the URL count or test settings before submitting.

## Queueing and charges

> Bulk URLs have lower priority than individual tests. We normally queue at least one twenty-fourth of your URL list per hour, but execution times cannot be guaranteed. Use the API if scheduling is important.

Acceptance creates a durable backlog with **no upfront run reservation**. URLs
are distributed across 24 hourly buckets starting at acceptance; the first bucket
is immediately eligible, and bucket sizes differ by at most one URL. Eligibility
is not a promised start time. A bounded dispatcher rotates between workspaces and
lists, carries overdue work forward, and admits one URL at a time as capacity
allows. It leaves room in the active queue for individual tests. Individuals pass
unstarted bulk work, including work already admitted; running or leased work is
not interrupted.

The full-list estimate is checked against current authoritative limits at intake.
Before each URL enters the execution queue, CBT rechecks permission, location
capabilities, capacity and allowance, then reserves that URL's normal units in the
same transaction as admission. Quota-blocked work can resume after the relevant
reset. Admission deductions still count when an admitted test fails or is
cancelled. Cancelling a URL while it is waiting in the backlog deducts nothing.
There are no bulk discounts, automatic paid overages or automatic reruns.

For example, 100 URLs with two repetitions and repeat view estimate **400 test
steps**. They still count as 100 URLs. A workspace with exactly 400 remaining
steps cannot submit that list. With sufficient allowance, intake reserves zero;
each admitted URL reserves four steps. Later individual tests may consume that
allowance and temporarily block remaining bulk work.

## Progress, cancellation and recovery

The receipt lists stable URL identities, bucket/eligibility time, waiting or
blocked reason, next retry time, admission, execution, publication and deducted
units. Result links appear for authorized saved captures. Missing or expired
execution history is explicit and never causes an automatic rerun. Recent bulk
submissions are listed below the form in the selected workspace and location.

Use **Cancel URL** or **Cancel unfinished URLs** to stop pending work and request
cancellation of admitted work. Completed captures keep their ordinary lifecycle.
**Retry individually** is an explicit new ordinary-priority test with a new normal
charge and private visibility. It does not reactivate the original backlog entry.
Transport retries reuse a request UUID and do not create another charge. Keep
that UUID when recovering an interrupted API request; use a fresh UUID when
intentionally creating new work.

Waiting backlog and protected execution material expire after **7 days**. Detailed
bulk URL/configuration history is available for **37 days** from acceptance; the
recent list shows at most 25 submissions. Cleanup is bounded and eventual, while
access and execution honor expiry immediately. Minimal owner/request/child and
retry receipts remain to prevent an expired request from resurrecting work.
After private material expires, re-enter it in a new individual test. Individual
saved reports retain their normal sharing, deletion and retention rules.

## API

Use a system-administrator browser session, the trusted app Origin and an
optional organization header. API keys cannot submit or retry bulk work.
Send a compact list plus one configuration; do not repeat the configuration per
URL. The request limit is **256 KiB** and at most ten active lists per workspace.
The server validates every URL before accepting the list.

```http
POST /web/api/v1/cbt/bulk
Cookie: corridora_session=YOUR_SYSTEM_ADMIN_SESSION
Origin: https://app.corridora.ai
X-CORRIDORA-TENANT-ID: YOUR_ORGANIZATION_UUID
Content-Type: application/json

{
  "requestId": "00000000-0000-4000-8000-000000000100",
  "urls": ["https://example.com/", "https://example.com/products"],
  "configuration": {
    "browser": "chrome",
    "location": "eu",
    "runCount": 2,
    "repeatView": true,
    "publicResult": false
  }
}
```

A `202` response is the private progress object, including `bulkId`, `children`,
`estimatedUnits` and `deductedUnits`. Reuse the same request UUID and unchanged
input to recover the same receipt. Changed input returns `409`; expired details
return `410`. Omitting a request UUID creates a new intake identity and cannot
provide transport recovery.

| Operation | Endpoint |
| --- | --- |
| Recent workspace lists | `GET /web/api/v1/cbt/bulk` |
| Read progress | `GET /web/api/v1/cbt/bulk/:bulkId` |
| Cancel unfinished work | `POST /web/api/v1/cbt/bulk/:bulkId/cancel` |
| Cancel one URL | `POST /web/api/v1/cbt/bulk/:bulkId/children/:childId/cancel` |
| New individual retry | `POST /web/api/v1/cbt/bulk/:bulkId/children/:childId/retry` with `{ "requestId": "NEW_UUID" }` |

Allowance failure returns HTTP `429`, error `bulk_run_allowance_exceeded`, the
shared `message`, and `details` containing `requiredUnits`, remaining daily/monthly
units, limiting windows and reset timestamps. It creates no backlog or deduction.
The server remains authoritative if another submission changes usage after the
browser estimate. A successful list receipt does not reserve the quoted balance.

The existing [`POST /batches`](README.md#run-a-test-with-the-api) remains separate:
it accepts up to **20 physical runs** atomically, may use different configurations,
and reserves the complete batch together. Its behavior and limits are unchanged.
Bulk testing does not provide load generation, simultaneous starts or recurring
schedules. To control submission times, schedule individual API requests yourself;
execution still depends on location capacity.
