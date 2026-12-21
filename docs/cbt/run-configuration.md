# Configure a Cross Browser Test (CBT)

Choose **Run test**, select an available location, then enter the website
URL, browser and optional test name. **Chrome** is selected initially and is the
managed API default. Choose another installed browser explicitly when needed.
An emulated device does not replace that browser selection.
Only installed browsers and device profiles can run at a managed location.

The **Extra** group beneath the URL contains **Run Lighthouse audit**, **Repeat
view**, and **Make test public**. Lighthouse is available when the selected
location supports audits. Choose **First step only** or **Every step** under **Lighthouse steps**. Each audit deducts one additional test step, per repetition and URL.
Repeat view replays the test with a warm browser cache and counts as another step. Public sharing
starts unchecked and requires sign-in. Anonymous tests require a security check and
have 5 daily and 25 monthly test steps, limited by browser and network across
locations. Review the test step breakdown and daily/monthly balances before submitting.

## Advanced settings

Expand the collapsed panel to open **General**, **Throttling**, **Requests**,
**Browser**, **Scripting**, and **Bulk testing**. Leave it collapsed to use the
defaults. Scripting is disabled with **Undergoing internal testing**; Bulk testing
is disabled with **In development**.

### General

**Runs** contains **Number of runs**, from 1–10, defaulting to one. Each run
starts with a fresh browser context and can produce its own report.

**Capture** contains **Capture request bodies**, **Capture response bodies**,
**Include Playwright report**, and **Enable debug logging**. All start off.
Configuration credentials are excluded from debug logs.

**Include Playwright report** captures an optional browser-session trace. Its
tooltip is **Off by default. Capture the default Playwright report**. Open the
bottom **Playwright report** section of Insights to inspect an available trace
with diagnostic permission. This uses the Playwright library Trace Viewer,
separate from a Playwright Test HTML report. [Trace report and access](reports.md#playwright-report)

**Capture request bodies** and **Capture response bodies** are independent
opt-ins under **General → Capture**. Both are off by default; request payloads and
response content are omitted from saved HAR files unless their corresponding
option is enabled. Request/response timings, status, MIME type, and byte sizes
remain available. API clients use `captureRequestBodies: true` and
`captureResponseBodies: true`. Public reports omit bodies even when a private
capture includes them.

**Timing** contains **Timeout**, from 1–120 seconds, and **Filmstrip frame rate**,
from 1–10 FPS. The defaults are 30 seconds and 1 FPS. The frame rate controls
still images extracted from recorded video: 1 FPS gives one image per second;
10 FPS gives one every 100 milliseconds. Higher rates create larger results.
Very long tests or high frame rates can reach capture file/size limits. Reduce
cadence or duration if a capture exceeds those limits. Failed tests remain in
run history.

### Throttling

**Viewport** provides independent **Width** and **Height** overrides from 1–8192
pixels. Each explicit dimension overrides that device dimension, then the
browser default.

**Emulation** contains **CPU slowdown**, **Device**, and **Browser Network
profile**. CPU slowdown ranges from 1–100: 1 is normal speed; 2 is half speed.
CPU slowdown above 1 and network profiles require Chromium. Network profiles
are cable, DSL, 4G, 3G, fast/slow 3G, 2G and FiOS; the default is **No
throttling**. These emulate browser network conditions. Host CPU/RAM budgets
remain managed by the location.

The Device selector lists installed Playwright profiles and starts at **Browser
default**. Profiles emulate viewport, pixel ratio, touch and mobile behavior.
They do not reserve a physical device. Safari uses WebKit on Linux. Firefox
cannot use mobile emulation. Incompatible settings produce an error; choose a
compatible browser or change the setting.

### Requests

**Authentication** contains **Use HTTP authentication**, **HTTP username**, and
**HTTP password**. **Authentication origin** is disabled until Bulk testing is
finished. When an API request omits the authentication origin, credentials are
scoped to each target’s origin.

**Request Headers** contains header name/value rows with per-header sensitivity
controls. **Request** contains **Cookies (JSON)** and **Host overrides (JSON)**.
**Blocking** contains **Domains** and **URLs**. **Delays** contains **Response
delays (JSON)** and **Delay method**.

The form uses header name/value rows. Mark a header **Sensitive** to use its
value during the test while excluding that header from saved capture configuration
and request/response headers in the HAR. Header matching is case-insensitive.
Sensitive values must be entered again for a new test; they are excluded from
reusable settings. This does not mask content that the tested page displays in
screenshots or video.

API headers use an object such as `{"Accept-Language":"en-US"}`. Set
`sensitiveHeaders` to the names to exclude, for example `["Authorization"]`.
Names can also identify response headers that are not custom request headers.
Host, proxy,
connection-management and Corridora management headers cannot be overridden.
Cookies accept one object or an array, including name/value, URL or domain/path,
expiry, secure, HttpOnly and SameSite attributes. Passwords are masked; private
request configuration is excluded from ordinary status, public configuration,
browser-local preview storage and debug logs.

Block domains are exact public hostnames. URL blocks are substring matches.
Response delays map patterns to milliseconds, for example
`{".css$":2000,".js$":5000}`. Patterns cannot contain groups, counted repetition
or backreferences and can use at most one quantifier. Delays are capped at
30,000 milliseconds. **Continue** delays before continuing the request;
**Fulfill** delays delivering the fetched response. Routing modifications cannot
be combined with repeat view because they disable the browser cache.

Hostname overrides use public DNS names, for example
`{"www.example.com":"staging.example.org"}`. Managed address and egress
restrictions still apply. They do not provide access to private infrastructure.

### Browser

This tab contains **Disable JavaScript**, **User Agent override**, **Append to
browser User Agent**, **Chrome flags**, and **Firefox preferences (JSON)**.
JavaScript is enabled by default.

Managed Chromium flags cover disabling extensions/background work, hiding
scrollbars, preferred reduced motion, color profile and language. Process,
sandbox, proxy and filesystem overrides are rejected. Firefox preferences cover
TRR mode, tracking protection, disk/memory cache, accepted languages and color
scheme; `{"network.trr.mode":2}` is accepted. The form lists the supported values.
Select Chrome flags from the searchable combobox to add removable configuration
pills. Selecting a different language or color profile replaces the previous
choice for that flag.

Appended User Agent text has its own tokens: `%TESTID%`, `%RUN%`, `%CACHED%` and
`%VERSION%`. They mean execution ID, repetition number, first/repeat indicator
(`0`/`1`) and actual CBT agent package version. These are request-header context
tokens, not general script variables. Appended text takes precedence over a User
Agent override.

### Scripting

This tab is disabled and marked **Undergoing internal testing**. Its settings
cover the script text editor, guided **Add step** dialog, typed variables, and
custom metrics. The following reference covers these settings in API requests.

#### Script variables

Use `%URL%`, `%HOST%`, `%ORIGIN%` and `%TEST_ID%` in parsed navigation/selector
values. The URL remains the submitted starting URL, including after redirects.
The test ID is the server-generated execution UUID, not the capture filename or
group ID. Each repetition and bulk target receives its own execution identity.

Define string, number or boolean parameters in **Variables** and reference them
with `%name%`. Names are case-sensitive and cannot replace reserved built-ins.
Mark confidential values **Secret value** to mask their inputs. `%%` escapes a
literal percent sign. Missing variables and prohibited expanded targets are
rejected before a run is accepted. Substitution cannot introduce another command.
Variable binding adds no test steps.

#### Custom metrics

Enable **Collect custom metrics** and add definitions with a stable ID, name,
revision, value type, optional unit, collection method and view/step scope.
Choose a User Timing entry, a dotted page-property path, or browser JavaScript
that explicitly returns a value:

```js
return document.querySelectorAll('img').length;
```

Typed parameters are data available as `parameters.name`; they are never inserted
into executable source. Code runs only inside the tested browser after native
measurements are saved. It can change the page and is not a passive measurement.
New HTTP work is blocked during collection and existing managed isolation stays
active. Service workers are blocked for captures using custom metrics.

Up to 20 definitions are accepted, with 8 KiB of source and 16 KiB of returned
JSON per metric. A parent watchdog gives each metric up to two seconds. Values
can be numbers, booleans, strings or bounded JSON. Zero, false and null remain
distinct from unavailable, error and timeout. Non-finite values, cycles and
oversized output are errors. Custom page metrics require JavaScript. Step scope
requires a journey or repeat view. Collection adds no test steps.

Private `custom-metrics.json` artifacts retain scope, repetition/view, definition
hash/revision, typed values and failures. Authorized scalar summaries are indexed
in PostgreSQL for API/MCP reads without opening ZIPs. The **Metrics** tab shows
the values; comparisons require matching known definitions, units and scope.
Arbitrary JSON stays in the artifact. Public sharing does not publish custom
outputs. Saved/imported code is never executed when reading a result.

WPT imports preserve named custom values from JSON exports and per-view metrics
files, as well as the original source bytes. Unknown units/revisions remain
unknown. WPT metric-block translation and the five `$WPT_*` data objects are
outside this collector’s supported contract.

### Bulk testing

This tab is disabled and marked **In development**. **Additional URLs for bulk
testing** accepts one HTTP(S) URL per line when available. Every URL uses the
same browser, location, repetitions, script, viewport, and public/private choice.
The batch limit is 20 total runs, including repetitions, within the workspace
allowance. The complete batch is accepted together; failed validation, capacity,
or quota checks queue and charge nothing. API clients can submit bulk tests
using the [API configuration examples](README.md#run-a-test-with-the-api).

## API configuration

Send the same settings as JSON to `POST /web/api/v1/cbt/runs` with the required
`X-CORRIDORA-API-KEY` header. Existing `testId`/`runType` retry and new-run flows
reuse private accepted settings on the server, rebind execution IDs and reset
public-sharing consent. Unsupported agents reject new settings before charging
quota. Upload destinations remain fixed to Corridora.

Lighthouse runs separately with its desktop audit configuration. It requires an
unauthenticated starting page without request modifications. Each audit adds one test step. Choose the first step or every navigation with
`lighthouseMode: "first-step"` or `"per-step"`; the choice applies to every
repetition and URL.

[Run and results guide](README.md) · [Public API routes](public/README.md)

An associated application trace opens inside the report. Both private result and
telemetry permissions are required in the result's organization. Personal results
without a verified organization association show an unavailable state; selecting
an unrelated organization never grants access. Trace data is excluded from
public reports and stays under its own telemetry retention policy.

## Test step deductions

A first view is one step. A repeat view is another step. With scripting enabled,
each soft or hard navigation is a step, including navigation triggered by clicks;
a click or wait without navigation adds no step. Authentication requests count
once per repetition. Lighthouse adds one step per audit on the first step or on
every navigation step, according to `lighthouseMode` (`first-step` or `per-step`).

Bulk testing applies the same configuration to each URL: configured steps × URL
count. Repetitions and repeat views apply to every URL. For two repetitions with
repeat view, a plain test uses four steps per URL; Lighthouse on the first step
makes six, and Lighthouse on every step makes eight. Three bulk URLs therefore
use 12, 18, or 24 steps respectively.

The configured deduction is reserved before queueing. Additional navigations
observed during scripting are deducted once when the capture is verified, even
when publication is retried. They can exhaust the allowance and block subsequent
tests until the next reset.

## GitHub Actions

The CBT GitHub Action checks out your repository, installs Node.js and npm
dependencies, builds and starts your application, installs the requested browsers,
and runs Telescope against its URL. Reports are uploaded through
`https://ingest.corridora.ai/v1/cbt/captures` and appear in your organization's
private [CBT results](https://corridora.ai/cbt/results).

This runs on your GitHub runner. It is a separate capture-ingestion workflow
from scheduling a test at a Corridora-managed location. CI captures use
organization history and retention capacity without scheduling or consuming
managed browser execution steps. Compare reports with matching runner, browser
version and test settings.

### Store credentials and settings

In GitHub, open **Settings → Secrets and variables → Actions**. Use a repository,
environment or GitHub organization **secret** for `CORRIDORA_INGEST_KEY`. Supply
an active **backend ingest key** from the intended Corridora organization, the
same credential used in `X-CORRIDORA-KEY`. RUM-purpose keys and the query/API
keys used to schedule managed tests are not accepted by this endpoint.

Use GitHub **variables** for non-secret configuration:

| Variable | Default or purpose |
| --- | --- |
| `CORRIDORA_ORGANIZATION_ID` | Recommended organization UUID. Uploads fail if it differs from the organization owning the key. |
| `CBT_URL` | `http://127.0.0.1:3000` |
| `CBT_START_COMMAND` | `npm start`; configure your app to listen at `CBT_URL`. |
| `CBT_BUILD_COMMAND` | `npm run build --if-present` |
| `CBT_WORKING_DIRECTORY` | `.`; set a package directory for a monorepo. |
| `CBT_BROWSERS` | `chrome`; a comma-separated list overrides it. |

An ingest key authorizes uploads to its own organization. The organization ID
is a consistency check; it cannot assign a report to a different organization.
Reading a private report still requires a signed-in account with access to that
organization. [GitHub Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)

### Add the workflow

[Download the example workflow](examples/github-actions.yml) and save it as
`.github/workflows/cbt.yml` in your application repository. Replace `@main` with
a reviewed full commit SHA when adopting it in production.

```yaml
name: Browser performance
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
jobs:
  cbt:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: corridora/app.cross-browser-test@main
        id: cbt
        with:
          ingest-key: ${{ secrets.CORRIDORA_INGEST_KEY }}
          organization-id: ${{ vars.CORRIDORA_ORGANIZATION_ID }}
          url: ${{ vars.CBT_URL || 'http://127.0.0.1:3000' }}
          start-command: ${{ vars.CBT_START_COMMAND || 'npm start' }}
          browsers: ${{ vars.CBT_BROWSERS || 'chrome' }}
```

The action includes checkout and defaults to Node.js 24. Use an Ubuntu runner;
the default Chrome installation requires x64. Application dependency installation
defaults to `npm ci`, so commit the npm lockfile. `working-directory`,
`install-command`, `build-command` and `start-command` adapt the workflow to your
repository. Set `start-server: 'false'` to capture an existing deployment. Empty
install/build commands skip those steps.

Secret-bearing workflows should execute trusted code. The example runs on
pushes to `main` and manual dispatch. Do not use `pull_request_target` to run an
untrusted pull request with the ingest secret. GitHub does not normally provide
these secrets to fork pull requests.

### Browsers, capture options and outputs

The default installs **only the latest stable Chrome**, forcing installation of
the current stable channel. `browsers` also accepts `chrome-beta`, `chromium`,
`edge`, `firefox`, and `webkit` (alias `safari`). Other browser binaries match the
action's locked Playwright version. Linux WebKit is an engine test, not Safari
running on a physical iPhone. Selected browsers run sequentially and produce
separate reports. A pinned action revision does not freeze the Chrome stable
channel; check recorded versions when comparing captures.

`wait-timeout` defaults to 120 seconds for application readiness.
`test-timeout` defaults to 30,000 ms and `frame-rate` to 1 FPS (range 1–10).
`include-playwright-report: 'true'` enables an optional native Playwright trace;
it is off by default and follows existing diagnostic artifact permissions.

After verified publication, the GitHub job summary links each report and the
organization results list. Reports retain the workflow-reported repository and
commit to identify the captured build; these labels are not a source-code attestation. Links include `workspace=<organization-id>` to select
the intended organization after sign-in. The action outputs `result-url` for the
first verified report, `results-url` for the list, `reports` as a JSON array of
receipts, and `report-path` for the runner-local ZIPs and receipts. Reports start
private; a workflow does not publish them publicly.

Failed captures upload available intact partial reports while leaving the job
failed. Temporary upload failures retry the same archive, which reuses its
verified report instead of creating a duplicate. Failed uploads fail the action
and preserve local report files for the rest of the job. The upload step receives
the ingest credential after application commands and browser capture finish.

Uploads accept native Telescope ZIPs up to 32 MiB compressed, 96 MiB expanded,
and 2,000 entries. Organization and eligible per-key ingest body limits may be
lower. Reduce capture duration or frame rate, or review authorized key/plan
settings, if an upload returns 413. The server verifies the manifest, artifact
sizes and checksums before acknowledging a report. It never uses archive fields
to select an organization or fetch target URLs.
