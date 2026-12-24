# Hosted MCP

Corridora exposes CBT tools through its hosted HTTP MCP endpoint at
`POST /web/api/v1/mcp`. Use the Corridora API/app host configured by your operator.
Report, review and progress URLs returned by tools are app-relative.

## Read saved results

The Personal read tools use your signed-in account or an explicitly scoped,
short-lived Personal read delegation:

- `telescope_list_results` finds eligible stored captures with bounded filters
  and pagination.
- `telescope_get_result` reads recorded summaries, measurement definitions and
  compatible custom scalars for one result or step.
- `telescope_compare_results` compares saved measurements and explains missing
  or incompatible values.

Results must have verified manifests and trusted publisher review. Uploading or
sharing a capture does not grant that review. Reading never starts a browser,
calls a field-data provider, executes metric source or opens ZIPs for scalars.
Current ownership, review, deletion and expiry continue to govern access.

## Managed tests

When your operator enables the managed MCP rollout, four additional tools are
available through a direct, current, non-demo Corridora session. API keys and
read delegations cannot use or approve this action surface. Each call explicitly
selects `workspace: "personal"` or the currently selected organization UUID.
The workspace argument does not grant membership or override another scope.

| Tool | Purpose |
| --- | --- |
| `telescope_list_locations` | Discover shared account-managed locations and fresh installed-browser capabilities. |
| `telescope_get_run_status` | Read an owned job's durable execution state and separate publication availability. |
| `telescope_submit_run` | Prepare one private browser test for your explicit review. |
| `telescope_cancel_run` | Prepare cancellation of an owned run or repetition group for your explicit review. |

Location discovery excludes operator/probe locations, controller addresses and
credentials. An execution finishing does not mean its artifacts are uploaded and
verified. Status distinguishes unpublished/pending/saved/unavailable results and
returns an authorized report link when current access permits it.

### Confirm an action

1. Supply the explicit workspace, catalog location and target/settings for a test,
   or the owned run ID for cancellation. Include a UUID `idempotency_key`.
2. The tool returns `approval_required` and a review link. This does not start,
   cancel or charge a test.
3. Open the review link in Corridora as the same user/session and workspace.
   Review the requested settings, then select **Confirm** or **Reject**.
4. Retry the original tool with exactly the same arguments and key to read the
   accepted run ID and its current status.

Reviews expire after five minutes. Changed targets/settings, foreign scopes,
session changes and expired/rejected reviews cannot execute the action. Repeated
confirmation or tool retries do not submit another job. A failed quota, runner
or admission check leaves the action unconsumed and does not charge it.
Cancellation requests do not turn an already completed run into a cancelled run.

The initial submission surface permits one private capture with an explicit
managed location, browser, name, timeout, viewport, CPU slowdown, filmstrip cadence
and supported visual/runtime/native-timing/security capture flags. Browser and
location capabilities still determine availability. Credentials, custom scripts
or metrics, request/response bodies, public sharing, repetitions, bulk, schedules,
Lighthouse, custom upload destinations and caller-supplied controllers are outside
this action surface. Use the regular authorized CBT workflows for those options.

An action confirmation does not grant publisher review to its resulting capture.
You can follow its authorized progress/report link; eligibility for the saved-result
MCP tools remains a separate check. Ordinary request receipts retain fingerprints
rather than raw target/settings; pending review data is private and removed through
consumption, rejection or expiry maintenance.

## Availability

Managed tools are disabled until the operator deploys their API migration and
review page and enables the feature. Local/stdio MCP delivery is **Not going to do**;
CBT has no planned `telescope mcp` mode or workstation MCP listener.

[Reports and comparison](reports.md) · [Custom metrics](custom-metrics.md)
