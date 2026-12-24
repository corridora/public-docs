# Native browser timings

Enable **Advanced settings → General → Capture → Native browser timings**, then
open **Insights → Native browser timings** in the private result. Collection is
**off by default** and requires a compatible version 10 location. Library/API
clients use `browserTimings: {}`; CLI users pass `--browserTimings '{}'`.
The GitHub Action accepts `browser-timings: 'true'` for the passive defaults.

The v2 collector installs before navigation and follows ordinary captures and
scripted journeys. Supported observations include Element Timing, Event Timing,
first input, long tasks, Long Animation Frames, paint/LCP/layout shifts,
navigation/resource extensions and native soft-navigation/interaction-paint
entries. API support and actual observations are separate: a supported API can
produce no eligible annotation, input, route or lifecycle entry. Collection never
enables browser flags or rewrites target response policies.

## Inspect and correlate evidence

Filter by context and entry type, page through 50 observations at a time, then
select **Inspect** on a row. The document-local cursor preserves its native clock.
**Attribution and provenance** exposes bounded layout-shift sources and signed
rectangles, task containers, script timing/source positions and native paint
snapshots. Element/container/resource references are opaque tokens. Script URLs
are reduced to origins; source code, function names and raw container IDs/names
are excluded. **Recorded resource** follows a retained resource reference within
the artifact without fetching the target URL. Available native Element Timing
identifiers and explicitly selected selectors can still reveal page structure;
review private exports before sharing them.

**Show selected time in waterfall** opens the video/filmstrip panel at the same
recorded time and moves the red waterfall cursor. It requires aligned media and a
bracketed context clock; unknown clocks remain document-local. The waterfall can
only display a marker within its recorded request range. Journey step filtering
uses recorded epoch bounds, retaining clock uncertainty. A document/activation
summary remains scoped to that lifetime, rather than becoming a step score.

Private browser views expose the complete bounded dataset through pagination.
Static HTML shows at most 200 rows; authorized JSON retains all bounded records.
Legacy v1 captures remain readable. Illustrative examples are labelled and never
substituted for missing saved evidence.

## Native SPA paint histories

Paints are matched by document, activation and native **interaction ID**, including
an initial paint snapshot exposed by a soft-navigation entry before its URL update.
Navigation IDs remain raw evidence; they are not used to guess paint ownership.
Histories retain matching candidates and their largest observed size/time, with
next-route, hidden or capture-end boundaries. An open route is a partial,
capture-bounded observation. These values are **not final official SPA LCP**, and
the collector does not claim that the browser detected every route.
[Native interaction-paint API](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/interaction-paint-timing)

## Interaction and activation policies

**Observed lab INP** groups native interaction IDs, uses the largest reported
duration per interaction and selects descending rank
`floor(interactionCount / 50)`. First input and delayed/duplicate entries with the
same ID do not count twice. Browser-reported duration rounding is preserved.
A missing native count uses retained interactions and marks the result partial;
short unreported events cannot be reconstructed. No eligible input is unavailable,
not zero. This bounded lab observation is separate from full-visit field INP.
[INP definition](https://web.dev/articles/inp)

BFCache restores retain their document/time origin and receive a new activation.
Prerender activation uses the native activation timestamp when supplied. Each
activation requires native visible/count checkpoints; count deltas define its
window. Initially hidden/prerendered load windows, hidden/resumed windows, late
installation, collection loss/failure, destroyed contexts and unmeasured
setup/custom-metric work withhold an unqualified score. A qualified restored or
activated window can expose observed input without carrying the old load's FCP
or blocking value forward. Ordinary Playwright automation can suppress prerender;
absence of activation is not proof that a production page cannot prerender.
[Prerender lifecycle](https://developer.chrome.com/docs/web-platform/prerender-pages)

Input delay and processing duration use native processing timestamps. Presentation
delay is the remaining reported duration; browser rounding can make it unavailable.
`eventDurationThreshold` defaults to 16 ms and accepts 16–104 ms in multiples of 8.

**Windowed blocking** merges long-task segments after their first 50 ms, intersected
with the initial activation's FCP to capture end or first hidden boundary. Missing
FCP, visibility or complete task evidence leaves it unavailable. LoAF blocking is
separate. This is not Lighthouse's TTI-based TBT. Generic indexed INP/TBT remain
unavailable; neither bounded lab value is promoted to field/shared metrics.
[TBT window definition](https://web.dev/articles/tbt)

## Explicit optional modules

An empty object enables supported passive main-document defaults. Individual
switches are `element`, `event`, `longtask`, `longAnimationFrame`, `softNavigation`,
`lifecycle`, `navigation` and `resource`; `false` disables the collector. Disabling
required evidence also withholds the corresponding summary.

Library/API/CLI structured options additionally support these opt-ins. The general
capture checkbox does not implicitly enable them:

| Option | Behavior and boundaries |
| --- | --- |
| `detailedAttribution: true` | Up to eight layout sources, task containers and attributed scripts per entry, with rectangles, opaque resource links and per-field provenance. |
| `childFrames: true` | Selected page frames get independent document lifetimes and clocks; their metrics are never summed into a page score. |
| `workers: true` | Dedicated workers expose bounded marks/measures and selected resources through late installation/polling; independent clocks and omissions stay explicit. No worker INP/blocking score is invented. |
| `annotations: [{selector: '.hero', kind: 'element'}]` | Up to 16 explicit selectors and 64 nodes receive owned prepaint Element/Container Timing annotations. Existing attributes are preserved; only owned annotations are removed at finish. `kind` also accepts `container`. |
| `container: true` | Observes experimental Container Timing only when available. Unsupported/empty outcomes remain explicit. |
| `selfProfiling: true` | Requests a policy-permitted, three-second JS Self-Profiling window. Blocked/unsupported results remain explicit. At most 256 samples, 128 stacks, 64 frames and 32 origin-only resources are retained. |
| `videoSelectors: ['video.preview']` | Up to four explicit selectors observe at most 128 video-frame callbacks per document. This observes existing playback; it does not start the video. |

Selectors are bounded to 256 control-free characters. Experimental support depends
on the installed browser and the target's existing policy. Profiling adds active
work, and annotations modify selected nodes; compare runs with the same options.
[Container Timing](https://wicg.github.io/container-timing/) ·
[JS Self-Profiling](https://wicg.github.io/js-self-profiling/) ·
[Video-frame callbacks](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback)

## Limits, overhead and privacy

`browser-timings.json` v2 retains at most **2,000 entries, 64 document/context
lifetimes and 1 MiB**, reserving metadata/summary space. Browser messages,
in-flight queues, resource maps and profile/context limits are bounded. Flushes
have a one-second deadline; interrupted/hung collection produces partial outcomes.
Omission signals can represent lost records, contexts or operations and are not a
precise count of missing browser events.

Collector accounting exposes observer work, packet counts, flush wall time and
incomplete flushes. These are not measured page slowdown and are never subtracted.
Local off/on trials do not justify default-on collection or a fleet guarantee.

Artifacts stay private to authorized result readers and are excluded from public
reports. Private ZIPs retain evidence; static reports use the same validated
definitions. Known malformed v1/v2 schemas are rejected during ingestion/import.
Future bounded schemas remain opaque in authorized exports with an unsupported
view. Other captured artifacts retain their own privacy rules.

[Capture configuration](run-configuration.md#general) · [Reports](reports.md) ·
[Features](features.md)
