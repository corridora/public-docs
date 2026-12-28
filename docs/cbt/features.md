# CBT features

Cross Browser Test (CBT) is built on Telescope by Cloudflare. These implemented
capabilities link to their usage guides. Availability depends on the deployed
version, installed location capabilities, captured evidence and your permissions.

- [Real browser testing](architecture.md#why-telescope-and-cbt-use-playwright) — Test Chromium, Firefox, WebKit and supported branded browsers using Playwright.
- [Managed locations](recurring-tests.md#locations-and-probes) — Select an available location, configure a test and follow its progress or cancel unfinished work.
- [Recurring tests](recurring-tests.md#create-and-manage-a-schedule) — Create versioned interval/daily schedules, run now, pause/resume, cancel occurrences and follow saved results in the selected workspace.
- [Stored credential references](recurring-tests.md#stored-credentials-and-parameters) — Encrypt origin-scoped authentication, cookies, login data and secret parameters; resolve current values at execution and revoke/resupply references.
- [Anonymous testing](public/README.md#open-without-a-personal-account) — Try browser-owned private tests within the anonymous allowance after a security check.
- [Managed API](README.md#run-a-test-with-the-api) — Schedule tests, read progress and reuse saved settings with an authorized API key.
- [Repetitions and repeat views](README.md#repeat-a-test-or-measure-a-journey) — Run independent repetitions and compare first visits with a warm browser session.
- [Conservative mobile defaults](run-configuration.md#quick-settings-and-defaults) — Start with a conservative connection and choose lower-powered or flagship emulated Android/iPhone layouts, with explicit performance limits.
- [Emulated devices and throttling](run-configuration.md#throttling) — Configure viewport/device settings and supported Chromium CPU and network profiles.
- [Request customization](run-configuration.md#requests) — Configure HTTP authentication, headers, cookies, blocking, delays and supported host overrides.
- [Browser controls](run-configuration.md#browser) — Set JavaScript behavior, user agent and supported Chrome flags or Firefox preferences.
- [Capture privacy controls](run-configuration.md#general) — Keep bodies off by default and opt into additional capture evidence when needed.
- [Scripted journeys](scripted-journeys.md) — System administrators can navigate, fill forms, select options, set checkboxes and assert visible/exact text with synchronized guided/text editors and private parameters.
- [Custom metrics](custom-metrics.md) — Collect typed page measurements with cancellation, deadlines, private results and explicit data-source capabilities.
- [Hosted MCP](mcp.md) — Read eligible saved results and, when enabled, manage private tests through an explicit browser review.
- [Bulk testing](bulk-testing.md) — System administrators can queue up to 100 URLs with shared settings, hourly eligibility, individual priority/accounting and per-URL recovery.
- [Batch API](README.md#run-a-test-with-the-api) — System administrators can submit up to 20 physical runs atomically with separate configurations.
- [GitHub Actions](run-configuration.md#github-actions) — Capture a repository on a GitHub runner and upload private organization reports, using latest stable Chrome by default.
- [WebPageTest imports](import-webpagetest.md) — Upload private saved JSON/ZIP or legacy text results, inspect per-capture outcomes, and reuse supplied timed frames, independent recordings and bounded browser-trace evidence.
- [Performance measurements](reports.md#performance-measurements) — Inspect recorded navigation, paint, layout-shift, server and user timing evidence.
- [Native timing collectors](native-timings.md) — Inspect private activation/SPA histories, bounded attribution and optional frame/worker evidence; filter observations and jump to aligned waterfall/media time.
- [Browser security checks](security-checks.md) — Review private policy/cookie/CSP evidence, explicit origin/SRI/worker/storage-name checks and retained suppressions; compare compatible snapshots offline.
- [Interactive waterfall](README.md#inspect-an-individual-request) — Inspect request phases, headers and permitted bodies in expandable rows or movable request panels.
- [Filmstrip, video and red scrubber](reports.md#filmstrip-and-video) — Play captured media beside a pinned, bounded filmstrip, jump to measured navigation milestones and follow the shared red time marker.
- [Visual completeness](reports.md#visual-completeness) — Read measured filmstrip percentages and a versioned RGB Speed Index when the recorded final image settles.
- [Runtime charts](reports.md#runtime-charts) — Correlate supported page CPU, received bandwidth, main-thread activity and long tasks with the waterfall.
- [Runtime diagnostics](runtime-diagnostics.md) — Inspect browser provenance, supported heap/DOM/rendering counters, document gaps, boundary snapshots and collection overhead.
- [Resources, bottlenecks and console](reports.md#resources-and-console) — Find large or slow requests, inspect resource breakdowns and filter captured browser messages.
- [Lighthouse and accessibility evidence](lighthouse-accessibility.md) — Read separate audit scores, bounded private rule/node evidence, explicit statuses and manual-review prompts in Insights.
- [CrUX field data](field-data-technologies.md#crux-field-data) — View saved origin-level Chrome p75 and histogram data with collection dates and coverage.
- [Cloudflare BEACON benchmarks](field-data-technologies.md#cloudflare-beacon-benchmarks) — Compare with saved worldwide engine/device cohorts, approximate percentiles and metric counts.
- [Detected technologies](field-data-technologies.md#detected-technologies) — Review passive retained header/resource fingerprints with private inferred versions and explicit coverage.
- [Carbon estimates](README.md#read-the-carbon-estimate) — View a documented emissions model based on complete captured transfer sizes.
- [Playwright trace reports](reports.md#playwright-report) — Opt into browser-session traces and inspect the embedded Trace Viewer with diagnostic access.
- [Saved-run statistics](saved-run-statistics.md) — Inspect compatible observations, descriptive quartiles, a real median-nearest capture and reauthorized JSON exports.
- [Synchronized saved-run comparison](reports.md#compare-saved-runs) — Play two captures on one elapsed clock with coordinated video, filmstrips and waterfall cursors.
- [Associated application traces](reports.md#associated-application-traces) — Inspect explicitly linked Corridora telemetry with independent organization/project authorization.
- [Private history and sharing](README.md#share-a-public-result) — Keep results private by default and explicitly share approved report content.
- [Saved-result management](README.md#manage-saved-results) — Change sharing or delete an authorized result with recoverable central cleanup.
- [Embeddable HAR renderer](waterfall.md) — Use the Corridora Waterfall package, server renderer or CLI in your own tools.
