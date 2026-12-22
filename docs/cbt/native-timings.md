# Native browser timings

Enable **Advanced settings → General → Capture → Native browser timings** before
a test, then open **Insights → Native browser timings** in the private result.
This option starts off and requires a compatible location. API/library clients
use `browserTimings: {}`; Telescope CLI users pass `--browserTimings '{}'`.
The GitHub Action accepts `browser-timings: 'true'`.

The collector installs before navigation and follows the main document across
ordinary captures and scripted journeys. Supported observations include annotated
Element Timing, Event Timing/first input, long tasks, Long Animation Frames,
paint/LCP/layout shifts, navigation/resource scalar extensions, and native soft
navigation/interaction-paint events. Lifecycle events record visibility,
prerender activation and persisted page transitions. It does not enable browser
flags, add annotations to the page, instrument workers/subframes, or run a profiler.
Support and observed entries are separate: an API may be supported without an
eligible annotation, input, SPA transition or lifecycle event occurring.

## Interpret the observations

The table preserves original document-local milliseconds, document and activation
IDs, bounded element identities, event processing timestamps and available native
scalar fields. Script attribution retains origins and durations rather than full
URLs or source code. Navigation IDs are retained when exposed. Lifecycle rows
identify event fallbacks; they are not invented native paint timestamps.

A selected journey step filters overlapping entries using its recorded epoch
bounds. Document summaries retain their own lifetime and do not become step scores.
A BFCache restore keeps the original document/time origin but has a new activation.
SPA events remain distinct from declared steps; only browser-reported detections
are retained, and an available initial interaction-paint candidate is captured.
The collector does not claim every SPA transition was detected or derive a new
SPA LCP from the document's original LCP.

**Observed lab INP** groups Event Timing entries by native interaction ID, takes
the largest duration in each interaction, then selects the descending rank
`floor(interactionCount / 50)`. A missing browser count uses retained interaction
counts and marks the observation partial. First-input entries with the same ID
are deduplicated by that grouping. No eligible input means unavailable, not zero.
Collection drops, failed observation, initially hidden documents, missing visibility
coverage, resumed visibility or unmeasured setup/custom-metric work withhold an
unqualified score. Multiple BFCache activations do not receive an invented
full-document INP. This bounded lab observation is separate from full-visit field
INP. [INP definition](https://web.dev/articles/inp)

Event input delay and processing duration use native processing timestamps.
Presentation delay is the remaining reported duration; browser rounding can make
that difference unavailable. The default Event Timing duration threshold is
16 ms. Shorter events may not be reported. API clients can set
`eventDurationThreshold` from 16–104 ms in multiples of 8.

**Windowed blocking** integrates the part of each long task after its first 50 ms,
intersected with FCP to capture end or first hidden boundary, merging overlapping
segments. Missing FCP, visibility or complete task evidence leaves it unavailable.
LoAF duration/blocking duration remains separate. This window is different from
Lighthouse's TTI-based TBT, so generic indexed TBT remains unavailable. The legacy
static processor no longer substitutes a literal zero.
[TBT window definition](https://web.dev/articles/tbt)

## Configuration and limits

An empty `browserTimings` object selects supported passive defaults. Individual
selections can be disabled with `element`, `event`, `longtask`, `longAnimationFrame`,
`softNavigation`, `lifecycle`, `navigation`, and `resource`. `false` disables the
whole collector. Disabling evidence needed by a summary makes that summary
unavailable. Existing paint/LCP/layout observations supply shared context.

The versioned `browser-timings.json` retains at most 2,000 entries and 64 documents,
within a 1 MiB artifact ceiling. Entry storage reserves space for metadata and
summaries; browser messages and in-flight buffers are bounded too. Drops, failed
observers and clock-mapping uncertainty remain visible. A bracketed browser/agent
clock sample aligns step filtering while retaining document-local timestamps. If
that sample is unavailable, the view keeps document observations without guessing
their step alignment. Views show up to 200 rows;
the authorized JSON retains the complete bounded dataset. Late events after a
crash or document destruction may be unavailable.

These observations are private to authorized result readers and excluded from
public reports. Exported private archives retain their evidence. Known malformed
schemas are rejected during ingestion/import; future bounded schemas remain opaque
in exports with an unsupported-view diagnostic. Static reports use the same
validated definitions. Observers add work, so compare like settings; default-on
collection is not implied by enabling other runtime charts.

[Capture configuration](run-configuration.md#general) · [Reports](reports.md) ·
[Features](features.md)
