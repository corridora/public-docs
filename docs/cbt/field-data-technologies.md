# Field data and technology insights

Open a saved result's **Insights** tab to see configured provider snapshots.
The browser capture remains available while enrichment runs or a provider is
unavailable. Opening a report reads saved snapshots; it does not schedule a
browser test or make a third-party provider request.

These panels describe different evidence. Native lab timings belong to the
captured browser session. CrUX describes an eligible site's Chrome population.
BEACON describes a published worldwide cohort. Technology findings are passive
inferences from retained capture signals. None replaces the native measurements
or calibrates an emulated phone's CPU.

## CrUX field data

CrUX requests use an operator-approved starting HTTP(S) **origin**, with all form factors.
An explicit server origin allowlist controls which sites may be shared with Google. Paths,
credentials, query strings and fragments are excluded from the upstream request;
non-public-looking names, literal IP addresses and nonstandard ports are excluded.
The key stays on the server. Data is cached and shared for the same normalized
origin, form-factor selection, metrics and producer revision.

The panel shows the returned 28-day collection period, retrieval date, revision,
LCP/INP/CLS p75 and available histogram proportions. Missing metrics remain
unavailable. A provider no-record response is distinct from quota or service
failure. The run's selected browser, phone preset and agent location do not define
this field population. [CrUX API and methodology](https://developer.chrome.com/docs/crux/api/)

## Cloudflare BEACON benchmarks

The initial catalog contains worldwide page-view cohorts for all devices/engines,
Mobile Blink, Mobile WebKit, Desktop Blink and Desktop Gecko. Choose among the
stored cohorts with **Benchmark cohort**. A lab agent's country does not select a
visitor country.

Each capture attaches the catalog available at capture time. Its source window
contains the last 28 complete source days available at catalog refresh. The panel
shows those dates, catalog retrieval time, producer revision and each metric's
observation count. A missing prior catalog, incomplete days or sparse metric
coverage stays explicit. Later catalog updates do not silently rewrite saved runs.

Approximate p75/p90 values come from merged published histograms using the RUM
Archive functions. LCP and INP use milliseconds. Source CLS values are divided by
1,000 and valid zero CLS is retained. Metrics with fewer than 100 published
observations or an incomplete 28-day window have no displayed percentile.
These counts describe published metric observations, not all visitors or total
site traffic. [RUM Archive querying](https://rumarchive.com/docs/querying/) ·
[Bucket definitions](https://rumarchive.com/docs/methodology/) ·
[Cloudflare dataset coverage](https://rumarchive.com/datasets/#cloudflare-beacon-dataset)

This is an adaptation of **Cloudflare BEACON / RUM Archive**, licensed under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Processing merges
page-view distributions across the source window, calculates approximate
percentiles and normalizes CLS units. Displayed/exported snapshots retain this
attribution and processing description. Preserve attribution and ShareAlike terms
when redistributing adapted benchmark data.

## Detected technologies

The pinned HTTP Archive Wappalyzer fork examines allowlisted retained response
headers, navigation URLs and recognizable script/XHR resource names. Processing
runs centrally after capture, with bounded inputs, heap and execution time.
The whole retained session supplies evidence, including journey pages; selecting
a step does not turn this into a per-step inventory.

Findings show technology names, categories and the engine's fingerprint confidence.
Authorized private views also show inferred versions and evidence types. Public
views exclude versions and private evidence. Confidence is a matching heuristic,
not proof of installation, exploitability or complete coverage. An unobserved
technology remains unknown.

The current detector uses no response bodies, cookies, DOM/JavaScript evaluation,
probes or additional site requests. Its coverage and truncation are explicit.
The engine/categories/rules are pinned to
[HTTPArchive/wappalyzer `a30c547f49244f532d8b8ff7fd7d9c1ad14014dd`](https://github.com/HTTPArchive/wappalyzer/tree/a30c547f49244f532d8b8ff7fd7d9c1ad14014dd).
The GPL-3.0 worker and corresponding source are maintained separately from the
Apache-licensed agent/browser packages. [Third-party notices](3rd-party.md)

## Snapshots and availability

**Download field and technology snapshots** exports the validated data shown in
this view, including source revisions, dates, scopes and attribution. Public
exports retain the public projection. The original browser artifacts and native
ZIP stay unchanged; the snapshot JSON is a separate export.

A server operator enables these sources and supplies restricted provider
credentials. Sources are disabled by default. Automatic discovery is limited to
recent captures and bounded queues; older captures may show that no enrichment
was scheduled. Explicit operator reprocessing creates a new revision. CrUX follows
its cache policy; the initial BEACON attachment remains tied to the capture-time
catalog. Existing source snapshots retain their dates rather than being silently
recalculated. Deletion and workspace changes fence stale job writes.

[Reports](reports.md) · [Native timings](native-timings.md) · [Features](features.md)
