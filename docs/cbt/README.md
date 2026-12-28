# Cross Browser Test (CBT)

Cross Browser Test (CBT) is built on Telescope by Cloudflare. It loads your test in a real browser and records the full session. Use our report to see when the page rendered, which requests took the longest, and what the browser logged.

Copyright attributions and license acknowledgements are available in [3rd Party Notices](3rd-party.md).

The [test workflow](architecture.md) explains configuration, execution locations,
saved results, and report access.

Browse [implemented features](features.md) for a short capability list with links
to the individual guides, or read [how to inspect a report](reports.md).

Playwright gives Telescope and CBT a common way to automate real browser engines,
isolate test sessions, follow application journeys and collect visual and network
evidence. Read [why Telescope and CBT use Playwright](architecture.md#why-telescope-and-cbt-use-playwright)
for the practical benefits and how browser support and emulated devices affect
your tests.

Start at the CBT landing page. The public route guide lists the landing aliases, location selector, and reference pages. [Open CBT](https://app.corridora.ai/cbt) · [Public Cross Browser Test (CBT) routes](public/README.md)

Try hosted browser tests anonymously, or create and verify a Corridora account for account-owned results and higher allowances. To explore an illustrative report, open the shared read-only demo and select **Try demo**. [Create an account](https://app.corridora.ai/signup?product=cbt) · [Try the CBT demo](https://app.corridora.ai/cbt/demo)

New tests run at the available locations listed in CBT. Use the browser workflow
or the [managed API](#run-a-test-with-the-api) to schedule a test. Signed-in
accounts can also manage [recurring tests and stored credentials](recurring-tests.md).

**Run Test** supports anonymous testing after a security check: 5 test steps per
UTC day and 25 per UTC calendar month. Both this browser and its network share
those limits across locations; people on the same network may share an allowance.
Keep your browser cookies and the progress/report URL to reopen private anonymous
results. Clearing cookies loses that access. Sign in to browse account history,
use the managed API, or share a report publicly. Published public reports remain
viewable through their shared URL.

Existing WebPageTest captures can be [imported into private CBT history](import-webpagetest.md) through the authenticated API or the offline operator utility.

The Results page has a **Pending tests** panel for scheduled and running tests,
plus captures awaiting upload verification. Select a test to open progress. The
panel refreshes every 10 seconds while visible, and uploaded captures move into
saved results. An empty queue shows **No pending tests**.

## Run a test

1. Select **Run Test**.
2. On **Select location**, review the available browsers. Choose **Configure test**. You can run anonymously or sign in for your account allowance.
3. Enter the URL and select a browser. Give the test a name if you want. When signed in, select **Make test public** beneath the URL to let anyone with the report link view the published result. The box starts unchecked.
4. Expand **Advanced settings** to open the **General**, **Throttling**, **Requests**, **Browser**, **Scripting**, and **Bulk testing** tabs. Leave it collapsed to use the defaults. Scripting is available on compatible version 8 locations; Bulk testing is disabled with **In development**. [Settings by tab](run-configuration.md#advanced-settings)
5. If testing anonymously, complete the security check. Select **Run test** and follow its progress. Use **Cancel run** for a single run or **Cancel unfinished runs** for a group.

Each test runs on the agent at the selected location. When a managed run produces a capture, the agent sends it to Corridora. A failed or cancelled run can still produce a partial capture. The agent keeps its raw files while Corridora verifies the upload and retries automatically if publication is unavailable. It deletes those files after verification.

The progress page shows the test outcome and adds **Uploading to Corridora** while publication is pending. It shows **Uploaded** when Corridora verifies the capture. For a group, the page lists the status and available report for each run. Select **View result** when the run has a saved report. Anonymous reports require the original browser cookie. Organization-key runs receive a saved receipt through their run status.

The run form offers the browsers configured and verified at that location. Cross Browser Test (CBT) supports `chromium`, `chrome`, `chrome-beta`, `canary`, `edge`, `firefox`, and `safari`. On Linux, `canary` uses the Canary build of Chrome for Testing, and `safari` uses Playwright WebKit.

### Repeat a test or measure a journey

In **Advanced settings → General**, set **Number of runs** from 1 to 10 and **Timeout** from 1 to 120 seconds. The defaults are one run and 30 seconds. Each run starts with a fresh browser context and can produce its own report. Turn on **Repeat view** in **Extra** to replay the same journey in that run’s warm browser context. Both views open the test URL at the start of the journey.

Open **Advanced settings → Scripting** on a version 8 location. Add up to ten actions after the starting URL: navigate, click, wait, fill fields, select options, set checkboxes, and assert visible or exact rendered text. Each selector/value is bounded to 512 characters. Repeat view replays the sequence in the same session. [Scripted journeys](scripted-journeys.md) explains credentials, failure behavior, syntax and accounting.

Use the guided controls or enter the steps in **Script text**. Put one command on each line. Blank lines are allowed.

```text
navigate /products
click #checkout
wait .summary
```

Both editors share the same steps and limits. If an edit in **Script text** is invalid, the guided steps stay in place. Fix the text to re-enable guided editing and **Run test**.

### Set viewport and CPU slowdown

Open **Advanced settings → Throttling**. Where custom capture settings are available, override either viewport dimension in whole pixels from 1 to 8,192. Each explicit dimension takes precedence over the selected emulated device and browser default.

For a Chromium-based browser, **CPU slowdown** accepts a factor from `1×` to `100×`. The default `1×` uses normal CPU speed. The location manages network shaping and memory limits.

### Add a Lighthouse audit

**Run Lighthouse audit** appears in **Extra** beneath the URL and is available
when the selected location supports audits. If it is unavailable, choose another
location. Audits require a starting page without authentication, emulated device
profiles, custom browser flags, or request modifications.
Choose **First step only** or **Every step** in **Lighthouse steps**. CBT audits
the selected navigation URLs in a separate Chromium browser using Lighthouse's
desktop preset and simulated throttling. Every audit adds one test step, per
repetition and URL. The native capture keeps its selected browser and settings;
these separate audits visit each unauthenticated URL without replaying its script
state or warmed cache.

After upload, open **Insights** to see performance, accessibility, best-practices,
and SEO scores, plus selected actionable findings. A failed or unavailable audit
leaves the native capture available. Accessibility scores describe automated
checks and require manual evaluation for a full accessibility review. Raw audit
JSON is retained as restricted evidence for system administrators. Owners can
load a bounded private rule/element projection in Insights.
[Detailed audits and accessibility](lighthouse-accessibility.md).

### Run a batch of URLs

Under **Advanced settings → Bulk testing**, enable **Use bulk queue** and add
one URL per line. Up to **100 URLs** use one shared configuration, with no
scripts or per-URL overrides. The full estimate must remain strictly below
each finite daily/monthly balance. Acceptance creates a lower-priority backlog;
normal units are deducted separately as each URL enters the execution queue.
The progress page supports per-URL cancellation, saved results and explicit
private individual retries. [Bulk testing](bulk-testing.md) explains hourly
eligibility, authentication, charging, recovery and API operations.

Both bulk URL submission and the atomic batch API require a system-administrator
browser session. The existing atomic `/batches` API remains limited to 20 physical runs and reserves
its full charge at admission.

### Analyze saved repetitions

Select up to 20 individual saved captures and choose **Analyze selected runs**.
The view qualifies recorded conditions and shows observed quartiles and an actual
median-nearest capture. [Saved-run statistics](saved-run-statistics.md) explains
selection, exclusions, first/repeat scope and authorized exports.

### Read the carbon estimate

The **Insights** tab calculates modeled grams of CO₂e from complete, verified
transfer sizes for a completed page view. It uses CO₂.js 0.19.0 and SWD model v4,
with global average electricity and unverified green hosting. It makes no extra
navigation, provider lookup, or run charge. Unknown sizes and partial captures
show **unavailable**. The estimate models captured transfers and their observed
cache behavior; it does not measure the agent's electricity consumption. Scripted
aggregate captures have no headline carbon estimate because views may overlap.

## Test step limits

Anonymous browser tests have 5 daily and 25 monthly test steps, limited by both
browser and network (IPv6 addresses share a `/64` allowance). These limits reset
in UTC and are shared across all locations. The introductory Pro allowance applies
to registered accounts.

All registered Personal workspaces and Free organizations use Pro CBT step limits through March 31, 2027, New York time. The normal Registered limits take effect at **12:00 a.m. ET on April 1, 2027**. Organizations with active paid subscriptions continue to use their plan limits. The introductory offer applies to CBT step allowances, with billing unchanged.

| Plan | Daily test steps | Monthly test steps | Result retention |
| --- | ---: | ---: | --- |
| Free (anonymous) | 5 | 25 | 3 days |
| Registered | 25 | 100 | 60 days |
| Pro | 100 | 1,000 | 13 months |
| Business | 500 | 5,000 | 13 months |
| Enterprise | Contact us | Contact us | Contact us |

Retention covers saved results and their artifacts. Paid retention uses calendar months. The introductory Pro step allowance does not change retention: anonymous Free results are retained for 3 days and Registered results for 60 days. Contact us for Enterprise allocations and retention. See [CBT plans](https://corridora.ai/cbt/plans) for the current allowances and retention.

The UI and API share the step allowance for the Personal or organization workspace you choose. Each first view and repeat view counts as one test step. With scripting enabled, every soft or hard navigation counts as a step, including navigations caused by clicks. Clicks and waits without navigation add no steps. An authentication request also counts as one step per repetition, whether captured or not.

Lighthouse adds one test step per audit. Set `lighthouse: true` and choose `lighthouseMode: "first-step"` (the default) for one audit per repetition and URL, or `"per-step"` to audit every navigation step, including repeat views. For example, three repetitions with repeat view and one explicit navigation use 12 browser steps; Lighthouse adds three steps on first-step mode or 12 on per-step mode, for totals of 15 or 24. Bulk testing multiplies the configuration's step count by the number of URLs.

The **Test step breakdown** shows the configured deduction before submission. Configured steps are reserved when accepted, including steps that later fail or are skipped. Additional navigations discovered during scripting are deducted once when the capture is verified, against the original admission day and month. These additional steps can exceed the remaining allowance; new tests then wait for a reset. Repeating a saved test deducts steps for the new request. Carbon calculation adds no steps.

## View your saved results

Open your account’s saved results and select a capture to view the report. The history shows the browser, location, capture time, status, and LCP, CLS, and INP pills when measured. Missing measurements show **Unavailable**. [Open Cross Browser Test (CBT) results](https://app.corridora.ai/cbt/results)

### Share a public result

If you selected **Make test public** when scheduling the test, copy the public report link from the progress page after it shows **Uploaded**. The same choice applies to every report in a multi-run test. Anyone with a public report URL can view the report without signing in. Share only tests whose target and recorded page content can be public, including screenshots and video. Corridora's release checks still apply before a report is available to share.

Public reports can include timing metrics, resource and waterfall details, screenshots, filmstrips, video, and public location information. Report URLs omit query strings and fragments. The public view omits raw console messages, request and response headers, cookies, bodies, original ZIP downloads, trace links, and sensitive runtime configuration. The result list, run progress, and cancellation require workspace access.

## Explore a report

- **Summary** shows recorded Core Web Vitals and performance metrics, such as Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS), Interaction to Next Paint (INP), First Contentful Paint (FCP), and Time to First Byte (TTFB). The test information and screenshot appear below the metrics when available.
- **Insights** shows captured Lighthouse summaries, the modeled carbon estimate and the optional Playwright report section, subject to evidence and access.
- **All Metrics** shows timing details captured by the browser, including navigation, paint, server and user timing, and layout shift events.
- **Waterfall** displays captured requests in chronological order. Inspect when a request started and how long the recorded phases took.
- **Filmstrip & Video** shows timestamped frames and plays the recording when one is available. Use the frames to see what changed as the page loaded.
- **Resources** breaks down request count, transfer size, and decoded size by file type. Expand a request to inspect its timing and sizes.
- **Bottlenecks** surfaces the largest files, longest requests, and recorded render-blocking resources. Expand a request to inspect its timing and sizes.
- **Console** shows captured browser messages. Select one or more severity labels to focus on the relevant messages.
- **Configuration** shows the recorded test location and settings.

The available metrics and artifacts depend on what the browser recorded for that test. If a report includes a scripted journey, select a recorded step to inspect its measurements. Reports labeled **Illustrative sample artifacts** show example data.

See the [report guide](reports.md) for pinned filmstrip/video scrubbing,
measurement availability, saved-run comparisons and trace permissions.

Compare CBT and WebPageTest reports for waterfalls, visual diagnostics, and optional audits. Review the reports and diagnostics currently available for your workflow. [Compare CBT and WebPageTest reports](https://corridora.ai/cbt/features#result-comparison)

### Inspect an individual request

In **Waterfall**, use the caret beside a request to expand its details inline.
Use the browser icon to open a separate request panel. Multiple panels can stay
open for comparison. Panels start on **General**, with **Network timing**,
**Request**, and **Response** tabs. The timing colors match the expanded row;
the request and response tabs show headers before their captured bodies.

On desktop, drag a panel by its header or focus its title and use arrow keys to
move it. Hover or focus the shortened path to see the full URL. Panels fill the
screen on mobile. Close a panel with its top-right X.

Details depend on the captured evidence and your access. Public reports omit
headers, cookies, bodies, and URL query strings and fragments as described in
[public result sharing](#share-a-public-result).

To render your own HAR outside CBT, use the published
[`@corridora/waterfall` package](waterfall.md). Svelte applications can use the
design system's [`HarWaterfall` component](https://docs.corridora.ai/docs/design-system/#inspect-har-requests).

## Check the effect of a change

Open a baseline report and a report captured after the change. Use runs with the same browser, location, and viewport, and match network and cache settings where recorded. If you’re reviewing a scripted journey, compare the same step. Start with the same measured metric in both reports, then use the waterfall or filmstrip to see what changed.

## Managed agents

Tests scheduled through the CBT UI or managed API run on Corridora-managed
agents. Select an available location in the UI or send its slug in an API request. Corridora operators provision and
maintain the location's browsers, controller and upload credentials. A Corridora
API key schedules managed work; it does not register an agent or authorize
native capture uploads from another host.

You do not need to install an agent to use the hosted CBT service.
The underlying [Telescope CLI and library](https://github.com/corridora/telescope/tree/main/packages/telescope)
can run independently. The [GitHub Action](run-configuration.md#github-actions)
adds a separate, authenticated CI capture upload using an organization backend
ingest key; it does not enroll the GitHub runner as a managed location.
[Importing existing WebPageTest results](import-webpagetest.md) is a separate,
authenticated data-import workflow.

## Test a repository in GitHub Actions

Use the [CBT GitHub Action](run-configuration.md#github-actions) to check out,
install, build and test an application on an Ubuntu GitHub runner. It defaults
to the latest stable Chrome and uploads native reports through
`ingest.corridora.ai` into the organization owning your backend ingest key.
Keep the key in GitHub Actions **Secrets** and non-secret settings in
**Variables**. Reports appear in the organization's private
[CBT results](https://corridora.ai/cbt/results).

## Run a test with the API

Moving automation from WebPageTest? Use the CBT API to keep core metrics
and familiar test workflows, with CBT's reporting UI and direct Corridora
support. The [migration guide](migrate-from-webpagetest.md) explains how to adapt
authentication, configuration, progress polling, and result parsing.

When a managed location is active, use `POST /web/api/v1/cbt/runs` to schedule a test. **API clients must send a valid Corridora API key in the `X-CORRIDORA-API-KEY` request header.** Use the same key to retrieve the run. [Manage Corridora API keys](https://app.corridora.ai/platform/keys)

```sh
curl --fail-with-body -X POST \
  -H "X-CORRIDORA-API-KEY: ${CORRIDORA_API_KEY}" \
  --json '{"url":"https://example.com/","location":"us-central","name":"Homepage baseline","timeout":30000}' \
  https://api.corridora.ai/web/api/v1/cbt/runs
```

Set `CORRIDORA_API_KEY` in your shell or CI secret store. Select an active managed location using its slug. Submit a public URL on its standard HTTP or HTTPS port and an optional name of up to 120 characters. To choose a browser, add `browser` with an ID available at that location. Omitting the field uses the location’s default browser. Timeout is in milliseconds and defaults to `30000`.

The optional JSON fields `runCount`, `repeatView`, `scriptSteps`, and `publicResult` default to `1`, `false`, `[]`, and `false`. Use an integer from `1` to `10` for `runCount` and a boolean for `repeatView`. Use `type` and `url` for a `navigate` step. Use `type` and `selector` for a `click` or `wait` step. Scripted navigation and extra views count toward the same [step allowance](#test-step-limits) as the hosted form. Set `publicResult` to `true` to make each eligible published report viewable by URL. [Report sharing](#share-a-public-result)

Where custom capture settings are available, pass either or both `width` and `height` as integers from `1` to `8192` in pixels. Omit both to use the default viewport. The optional numeric `cpuThrottle` ranges from `1` to `100` and defaults to `1`. A factor above `1` requires a Chromium-based browser. [Viewport and CPU slowdown](#set-viewport-and-cpu-slowdown)

Replace the example URL, path, and selectors with values from the public site you test.

```json
{
  "url": "https://example.com/",
  "location": "us-central",
  "name": "Homepage and checkout",
  "runCount": 3,
  "repeatView": true,
  "scriptSteps": [
    { "type": "navigate", "url": "/checkout" },
    { "type": "click", "selector": "#show-summary" },
    { "type": "wait", "selector": "#order-summary" }
  ]
}
```

A `202` response returns the server-generated `testId` and the number of units reserved in `acceptedCharge`. Use `GET /web/api/v1/cbt/runs/{testId}` to check progress or `POST /web/api/v1/cbt/runs/{testId}/cancel` to cancel unfinished work. For a multi-run request, the same `testId` tracks or cancels the group. The response includes a `runs` array with each run’s ID, status, and publication state when available. A run scheduled for sharing shows `publicResult: true`. A saved public receipt shows `publication.isPublic: true`. Use `publication.resultId` in `https://app.corridora.ai/cbt/results/{resultId}` to share the report. A `429` response includes `Retry-After`. Plan-limit responses also include the applicable usage and reset times.

### Run again with saved options

To schedule another execution with identical configuration, set `TEST_ID` to the `testId` returned by its original submission. Send `testId` and `runType` as headers on a `POST` with an empty body.

```sh
curl --fail-with-body -X POST \
  -H "X-CORRIDORA-API-KEY: ${CORRIDORA_API_KEY}" \
  -H "testId: ${TEST_ID}" \
  -H 'runType: new-run' \
  https://api.corridora.ai/web/api/v1/cbt/runs
```

Both `runType: retry` and `runType: new-run` reuse the saved execution options, including repeat view, script steps, custom viewport, and CPU slowdown. Use the original group `testId` to repeat the full group. The new reports are private. To share a new report, submit explicit JSON options with `publicResult: true`. The saved options must pass current validation. Each accepted request reserves its own test steps and returns `202` with a fresh `testId`. Use the fresh ID to track or cancel the new work. When using saved options, an invalid header or a missing partner header returns `400`. JSON submissions with test options do not require these headers.

A missing or inaccessible source returns `404`. Finished runs that produced no capture become eligible for queue cleanup after 48 hours. Pending uploads remain available for retry, and verified run receipts remain available for 30 days. A group stays available until every run in it is eligible for cleanup. You can send the JSON options again to start a new run after the source is gone.

See [public CBT routes](public/README.md).


### Submit a batch with the API

System administrators can send `POST /web/api/v1/cbt/batches` with their
browser session cookie, the trusted app `Origin` and JSON
containing `tests`, an array of ordinary run configurations. Include an optional
UUID `requestId` on the batch for safe retries. Each configuration can set
`lighthouse`, `lighthouseMode`, `runCount`, `repeatView`, and `scriptSteps`. The total physical runs
cannot exceed 20. The response includes `batchId`, `testIds`, per-run `runs`, and
`acceptedCharge`. Read or cancel the batch at `/batches/<batchId>` or
`/batches/<batchId>/cancel`. Individual test IDs continue to work with the normal
run and retry endpoints. All items use the authenticated workspace's limits.

## Advanced configuration reference

[Run configuration](run-configuration.md) covers all managed request/browser
settings, emulated devices, variables, custom metrics and API behavior.

## Manage saved results

The results list provides **Make public**, **Make private** and **Delete** for
results your workspace can change. Sharing starts private. Making a result
private revokes public report and artifact reads without changing capture bytes.
Concurrent sharing changes require refreshing the list. Demo and read-only
contexts cannot mutate results.

Delete confirms the selected result, revokes access immediately, and schedules
retryable cleanup of result-owned central objects, indexes and associated
control data. Other runs and usage charges are preserved. It does not send a
delete request to the execution agent; remaining local captures expire under
the location’s retention policy. Normal verified uploads still remove local
captures immediately.

An associated application trace opens inside the report overlay. Trace access
requires the existing Corridora organization/project permissions independently
of result access. A public report does not grant access to a private trace.
Deleting a CBT result does not delete the associated application trace.

Repeat view keeps the browser session, while actual HTTP-cache reuse depends on
the location request-routing policy. A view label alone does not establish cache
hits. See [recorded scope and statistics](saved-run-statistics.md#included-captures).
