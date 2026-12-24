# Saved-run statistics

Select up to **20 saved captures** from the Completed results list, expanding a
repetition group to select its individual captures. Choose **Analyze selected
runs**. Two selected captures can still open the existing synchronized comparison.
Statistics use saved evidence and create no browser jobs or test-step deductions.
A registered account and current access to each selected workspace result are
required; public links and access to one group member grant no cohort access.

## Included captures

The first eligible selected capture anchors the conditions. The initial cohort
supports native navigation measurements with known matching recorded browser and
engine/version, location, viewport, host-relative CPU slowdown, network method and
profile, first/repeat view policy, selected step and complete observed target
identity. Target equality includes query parameters, with a private digest in the
summary. Matching software settings do not prove identical host load or physical
phone performance.

Choose **Starting page · first view**, **Whole capture**, or a recorded step.
Whole-journey summaries generally cannot supply a comparable navigation sample.
A repeat-view step forms a separate warm-view cohort; it is not pooled with cold
first views. “Cold/warm” identifies the recorded first/repeat policy, not a claim
that every request missed or hit the cache. Playwright request routing disables
HTTP caching when that routing path is active; the native no-routing repeat fixture
does not qualify every managed location. [Playwright routing behavior](https://playwright.dev/docs/api/class-browsercontext#browser-context-route).
Earlier captures without explicit
conditions remain excluded. Imported and illustrative populations are listed
separately as unqualified for this native cohort.

Failed, cancelled, unavailable, deleted or unauthorized captures remain visible
with an exclusion reason. A partial capture can contribute an explicitly measured
value, but unavailable metrics never become zero. Each metric must use the same
known definition. The view reports **included / selected** separately for LCP,
FCP, TTFB, load, CLS, request count and observed transferred bytes.

## Distributions and representative capture

For every metric, CBT displays the observed count, minimum, first quartile,
median, third quartile and maximum. Quartiles use linear interpolation at
`(n − 1) × p` over sorted observations (Hyndman–Fan type 7). The plot shows actual
values; these are descriptive convenience samples, not population percentiles,
significance tests or causal effects. One value is labeled a single observation.

Choose a **Primary metric**, initially LCP. The representative is the actual
included capture nearest that metric's sample median, with ties broken by capture
time and then capture ID. An even sample's arithmetic median is a statistic; CBT
does not invent a capture, average recordings or synthesize filmstrip frames.
A missing primary measurement yields no representative. Open the original report
to inspect its own media or select two actual captures for comparison.

Expand **Recorded conditions** and **Included observations and exclusions** to
inspect the cohort. Up to four metadata requests run concurrently with a 15-second
cohort deadline; remaining reads are explicitly unavailable on deadline. Media,
HAR, trace and audit files are not fetched by this statistics view.

## Export and lifecycle

**Prepare observations JSON** reauthorizes every member on the server, then
provides the current observations, conditions, definitions, exclusions, algorithm
revision, statistics and representative ID. Current access or lifecycle changes
can make the export differ from the displayed snapshot. An unavailable member
has no report link or private metadata. Recompute the quartiles from the exported
values to reproduce the numbers.

Changing the workspace/cohort or primary metric cancels stale export preparation
and revokes its download URL. Original report and artifact reads retain their own
current authorization. Selection and export do not change sharing, retention or
capture identity. These statistics do not schedule balanced A/B pairs, apply
optimization experiments or implement recurring monitoring.

The source requires compatible API and web hosts with design-system
`1.1.0-rc.6`. Historical summaries are not silently rewritten to fabricate missing
conditions. Deployed fleet acceptance remains separate from local fixture tests.
