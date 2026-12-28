# Recurring tests and stored credentials

Open **Recurring tests** while signed in, or visit `/cbt/schedules`. Select
**Personal** or an organization workspace before creating or managing tests.
Organization members can view their workspace's schedules; organization
administrators manage them. A system administrator can manage shared locations.

## Create and manage a schedule

Choose a name, page URL, browser and authorized location. Set an interval of at
least 60 seconds, or a daily time with an IANA timezone such as
`America/Denver`. The first recurring execution is the next due time. **Run now**
creates a separate occurrence. Set a start deadline to bound how long an
occurrence can wait for capacity or quota.

Expand **Advanced test settings** for ordinary CBT configuration as JSON, such as
`{"repeatView":true,"browserTelemetry":true}`. The page URL, browser and timeout
fields take precedence. Scripted journeys and executable custom metrics require a
system administrator. Stored definitions reject inline credentials and parameters;
use a stored reference for those values.

**Edit** saves a new immutable definition version. **Pause** stops new recurring
starts, cancels waiting work and requests cancellation of active executions. **Resume** computes the next due time.
**Delete schedule** retires the schedule. Occurrences retain their original
version, status and available run/result links. **Cancel occurrence** requests
cancellation of its unfinished work.

An unavailable probe or exhausted allowance leaves an occurrence pending until
its deadline. An occurrence that cannot start is recorded as missed rather than a
failed page test. A previous admitted occurrence prevents overlapping executions
of the same schedule. Browser execution and verified result publication have
separate states; a finished capture can still be uploading.

## Stored credentials and parameters

In **Stored credentials and parameters**, create a named reference for an exact
HTTPS origin such as `https://example.com`. Values are encrypted and are never
returned in the list, copied into saved definitions, or saved in browser drafts.
Supported JSON keys are `auth`, `cookies`, `loginRequest` and `parameters`, using
the [ordinary request configuration](run-configuration.md#requests) shapes.

For example:

```json
{
  "auth": { "username": "test-account", "password": "your-test-password" },
  "parameters": { "sessionToken": { "type": "string", "value": "your-token" } }
}
```

Select the reference in a schedule. The current authorized value is resolved when
a probe first claims an execution, so rotation does not require editing every
schedule. Parameters in stored references are always treated as secret. Cookies
are restricted to the exact target host, and authentication/login endpoints must
match the reference origin. Stored custom-header references are unavailable;
custom headers remain supported for individual runs.

**Revoke** removes the stored value and blocks future execution uses. **Resupply**
replaces its value under the same reference and origin. A pending occurrence can
resume after resupply if its start deadline remains open. An attempt already
assigned to a probe retains its original execution snapshot for replay and
recovery. Cancel that occurrence if it must stop immediately.

Authenticated Lighthouse execution is unavailable. A reference containing HTTP
authentication, cookies or login settings cannot be combined with Lighthouse.
Capture bodies and trace diagnostics have their own privacy controls; review the
captured application content before sharing a report.

## Locations and probes

Location visibility and ownership come from the central location catalog. Private
locations appear only in their owning workspace. Shared locations are available
to eligible accounts and anonymous tests. Availability reflects a fresh, enforced
probe with compatible browsers and sufficient local spool capacity.

Authorized managers can edit their private location metadata and enable/disable
it in **Location settings**. New private locations need an enrolled, configured
probe before they can execute tests. Registration alone does not grant access to
private-network targets. Managed probes currently support approved public IPv4
HTTP(S) targets on standard ports.

Reports keep the location name and public metadata recorded when capture started;
renaming a location affects future captures. Probe credentials, transport details,
private addresses and operational state are excluded from ordinary report metadata.
