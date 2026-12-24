# Read a CBT report

Open a saved result from **Results** or follow the report link from a completed
test. Reports show the evidence actually retained for that capture. Browser,
step, capture settings, deployed version and permissions affect availability;
illustrative demo reports are labeled as examples.

## Performance measurements

Start with **Summary**, then open **All Metrics** for recorded navigation,
paint, layout-shift, server and user timings. For a journey, select the recorded
step and view before interpreting measurements. A missing value means there is
no supported measurement for that selection; it is not a measured zero.

Metric labels do not guarantee every browser collected that metric. In
particular, generic indexed INP/TBT remain unavailable; separately qualified
observed lab INP and windowed blocking are available in private Insights when
the new collector has sufficient evidence. [Definitions](native-timings.md)
The separately labeled RGB Speed Index below uses a different definition from
WebPageTest or Lighthouse; imported values retain their source definitions.

## Filmstrip and video

In **Waterfall**, expand the media panel above the requests. Video or the selected
frame appears on the left and the horizontal filmstrip on the right. The expanded
panel stays pinned to the top of the waterfall's scrolling area while you inspect
requests below it.

Select a frame, seek along the timeline or play the recording to move the shared
red time marker. Playback and frame selection follow the captured timestamps.
If video is absent, available frames can still be inspected. **Filmstrip & Video**
also provides the separate media view.

Frame rate limits the evidence: a 1 FPS capture provides one frame per second,
even if you move the cursor more precisely. Unknown media/waterfall alignment is
shown explicitly; a marker is not guessed from missing timing data. Filmstrip
frames show percentages only when a measured visual-progress artifact is available.

[Request inspection](README.md#inspect-an-individual-request) · [Capture cadence](run-configuration.md#general)

## Visual completeness

Enable **Visual completeness** before a capture to measure progress from the
recorded filmstrip. Available percentages appear below each sampled frame; the
media view also shows completion time and **RGB Speed Index** when supported.
Missing data stays unavailable, including on older captures.

The versioned `rgb-difference-v1` method downsamples the full recorded viewport to
32 × 32 RGB pixels, ignores channel differences up to 8, and compares each image
with the last recorded image relative to the first. The displayed curve retains
the greatest measured progress so far. RGB Speed Index integrates the remaining
fraction over actual frame intervals using the preceding sample; completion is
the first observed sample reaching 99%. It is not interchangeable with WebPageTest's
or Lighthouse's Speed Index and is kept separate from those headline metrics.

Completion metrics require the last three recorded samples to settle across at
least 100 ms. Moving final images produce partial evidence; matching initial/final
images with intervening changes are ambiguous. Animation, video, late changes and
sampling cadence limit interpretation. The final image is an observed reference,
not proof that every asset or business task finished. No intermediate frames are
invented. Timing uncertainty and unavailable navigation/step alignment remain visible.

## Runtime charts

Enable **Runtime charts** before a capture. Supported charts appear with the
waterfall and share its elapsed cursor; select a chart time to seek the media.
For journeys, the selected step/view sets the time origin.

- **CPU utilization** measures the captured page's main-thread CPU time as a percentage of elapsed sample time, not whole-browser or host CPU.
- **Received bandwidth** measures encoded HTTP response-body bytes received by the page target per sample window, in kbit/s; it is not the configured connection speed or complete wire traffic.
- **Browser main thread** shows wall-clock task busy time per sample window, not every browser process, worker or GPU task.
- **Long tasks** shows observed main-document tasks lasting at least 50 ms, not a computed TBT or INP score.

Chromium counters are sampled approximately every 250 ms. Portable long-task
observations depend on browser support; Firefox/WebKit counters remain explicitly
unsupported. Missing samples, counter resets and query failures create gaps or
partial states rather than measured zeros. Clock uncertainty is shown; data without
a verified alignment is retained without drawing a guessed correlation. Optional
observers and protocol queries add some work to the test; compare like settings.

Version 2 captures also offer collapsible **Memory, DOM and rendering diagnostics**,
**Capture environment** and **Boundary snapshots**, with sample-query overhead
and document/reset gaps. [Runtime diagnostics](runtime-diagnostics.md) explains
the gauges, duration counters, provenance and coverage limits.

## Resources and console

**Resources** groups request counts, transfer sizes and decoded sizes by file
type. **Bottlenecks** highlights large files, long requests and recorded
render-blocking resources. **Console** shows captured browser messages with
severity filters. Expand a request to investigate its recorded details.

## Native timing and security observations

Private Insights includes [Native browser timings](native-timings.md) and
[Browser security checks](security-checks.md) when enabled for the capture.
Timing rows preserve document/activation clocks and supported native evidence. Filter contexts/types, page through records, inspect attribution and follow retained resource references. With bracketed clocks and aligned media, jump to the same red waterfall cursor; unknown clocks remain document-local.

The observations remain private;
security findings retain revisioned review guidance, value-free counts, stable category fingerprints and suppressions. V2 also shows module availability, policy parsing, redirect/failure scope and collector accounting. Missing,
unsupported and partial evidence stays explicit. These artifacts are excluded
from public reports and remain part of authorized private exports.

## Playwright report

For a future capture, enable **Advanced settings → General → Capture → Include
Playwright report**. It is off by default. This records a Playwright browser-context
trace; it is separate from a Playwright Test HTML report or assertion results.

Open **Insights** and scroll to the bottom **Playwright report** section. With an
available trace and diagnostic permission, select **Show trace report** to open
the embedded viewer, **Open Trace Viewer** for a separate tab, or **Download
trace** for the saved archive. The viewer loads from the report host and uses
the authorized capture artifact.

Full diagnostic artifacts currently require system-administrator access. Ordinary
workspace membership or a public report link does not grant that permission.
An absent or inaccessible trace shows an unavailable message. Enabling capture
does not change who can access it, and cannot add a trace to an older result.

Measured **Navigation start**, **FCP**, **LCP**, **DOMContentLoaded** and **Load**
jump buttons appear in the expanded waterfall media panel when their entries and
media alignment are available. They use the selected navigation's recorded times;
action intervals and unknown clocks do not receive guessed navigation milestones.
The last captured LCP candidate is used. Unset load-event zeroes are omitted.
Step jumps map the recorded document origin onto the trimmed clip's start;
missing or inconsistent origin metadata leaves those jumps unavailable.

Large filmstrips mount at most 64 frame buttons at once while retaining the full
horizontal timeline. Scroll or use Left/Right/Home/End and the time slider to
reach the retained frames. Changing steps or tabs pauses and resets playback.
Recordings that end before the waterfall are labeled; later filmstrip playback
continues through available recorded frames. Missing recordings leave the
filmstrip available, and unknown frame intervals are never interpolated.

**RGB difference v1** measures progress relative to the last observed image using
32 × 32 RGB samples. Identical endpoints cannot establish progress; significant
reverse changes or an unsettled final image withhold completion metrics. Missing
or reordered source frames are rejected. Actual sample timestamps and maximum
cadence remain visible in the diagnostic artifact. Motion between samples,
changes outside the captured crop and changes after recording ends are unknown.
This metric remains separate from WebPageTest/Lighthouse Speed Index.

## Compare saved runs

Select two completed runs in **Results**, then choose **Compare runs**. The first
selection is the baseline; **Swap runs** reverses the comparison. Review the
recorded browser/version, location, viewport and network conditions before
interpreting differences.

The comparison shows compatible metric changes and provides shared **Play/Pause**,
**Reset**, time and playback-speed controls for both videos, filmstrips and
waterfall cursors. Each side has independent recorded step/view selectors.
Each side holds its latest captured frame until its next sample; displayed
frame timestamps preserve sampling differences. A shorter capture is marked
ended and holds its final frame without stretching its timeline. Missing video
does not prevent inspecting recorded frames. Switching a capture resets playback.
Multi-page/repeat-view headline comparisons use the starting page's first view.
Compatible [custom metrics](custom-metrics.md) require matching definitions, units and scope.

Comparing saved captures does not launch a controlled A/B experiment or establish
statistical significance. Review each side's recorded conditions and emulation
labels; an unaligned capture does not receive a guessed waterfall cursor.

## Associated application traces

An explicitly associated Corridora application trace can open inside the report
overlay. Result access and telemetry organization/project permissions are checked
independently. Unverified personal/unscoped associations remain unavailable;
selecting another workspace cannot grant access. Application traces have their
own lifecycle and are excluded from public reports.

These traces describe instrumented application activity. They are separate from
the optional Playwright browser-session trace above.

[Run configuration](run-configuration.md) · [Lighthouse](README.md#add-a-lighthouse-audit) · [Sharing and deletion](README.md#manage-saved-results)

## Field data and technologies

Insights includes configured [CrUX, Cloudflare BEACON and passive technology
snapshots](field-data-technologies.md). Field populations and cohort benchmarks
remain separate from lab measurements. Dates, scope, revisions, coverage and
unavailable states are visible. Technology versions/evidence are private; a
separate JSON export preserves the view's validated snapshots and attribution.
Opening the report reads stored data and makes no provider requests.

## Descriptive saved-run statistics

Select an explicit cohort of up to 20 saved captures for known-condition native
navigation statistics, observed quartiles and a real median-nearest representative.
[Saved-run statistics](saved-run-statistics.md) documents definition/condition
exclusions and current-authorization exports. This adds no test execution.

## Detailed Lighthouse evidence

Authorized private Insights can load bounded rule and node evidence on demand,
with explicit failed/passed/manual/inapplicable/error results and manual review
prompts. [Lighthouse and accessibility evidence](lighthouse-accessibility.md)
documents scope, bounds and privacy; raw audit files remain restricted.
