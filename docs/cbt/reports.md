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
particular, native INP, TBT and Speed Index require their respective collectors;
an imported WebPageTest value retains its source definition. Screenshots and
filmstrip playback alone do not measure visual completeness.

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
frames do not currently include measured visual-completeness percentages.

[Request inspection](README.md#inspect-an-individual-request) · [Capture cadence](run-configuration.md#general)

## Resources and console

**Resources** groups request counts, transfer sizes and decoded sizes by file
type. **Bottlenecks** highlights large files, long requests and recorded
render-blocking resources. **Console** shows captured browser messages with
severity filters. Expand a request to investigate its recorded details.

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

## Compare saved runs

Select two completed runs in **Results**, then choose **Compare runs**. The first
selection is the baseline; **Swap runs** reverses the comparison. Review the
recorded browser/version, location, viewport and network conditions before
interpreting differences.

The comparison shows compatible metric changes and advances both filmstrips on
the same elapsed timeline. Each side holds its latest captured frame until its
next sample; the displayed frame timestamps preserve sampling differences.
Multi-page/repeat-view headline comparisons use the starting page's first view.
Compatible custom metrics require matching definitions, units and scope.

Comparing saved captures does not launch a controlled A/B experiment. Coordinated
video playback and dual-waterfall cursors are separate future work.

## Associated application traces

An explicitly associated Corridora application trace can open inside the report
overlay. Result access and telemetry organization/project permissions are checked
independently. Unverified personal/unscoped associations remain unavailable;
selecting another workspace cannot grant access. Application traces have their
own lifecycle and are excluded from public reports.

These traces describe instrumented application activity. They are separate from
the optional Playwright browser-session trace above.

[Run configuration](run-configuration.md) · [Lighthouse](README.md#add-a-lighthouse-audit) · [Sharing and deletion](README.md#manage-saved-results)
