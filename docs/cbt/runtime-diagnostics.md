# Browser runtime diagnostics

Enable **Runtime charts** in **Advanced settings → General → Capture** before
running a test. API/library clients use `browserTelemetry: true`; CLI users use
`--browserTelemetry`. Compatible fresh managed forms enable it by default; the
library/CLI default remains off. Collector `browser-runtime-v2` adds the evidence
below. Older captures retain their original available charts without backfill.

## Memory, DOM and rendering

In the waterfall's runtime section, expand **Memory, DOM and rendering diagnostics**.
The charts use the same elapsed cursor as the media and waterfall.

| Measurement | Source and meaning |
| --- | --- |
| JavaScript heap used / allocated | Chromium Performance gauges in MiB; allocated heap is not a memory limit or total browser RAM. |
| DOM documents, nodes and event listeners | Chromium Memory counters, shown as snapshots rather than rates. |
| JavaScript execution | Difference in the target's script-duration counter per sample interval. |
| Layout / style recalculation | Differences in the target's layout/style-duration counters per sample interval. |

Script/layout/style durations can overlap; do not add them as a CPU total.
CPU remains page-main-thread thread-clock task time. Main-thread activity uses
wall-clock task time. Bandwidth uses received encoded HTTP-data events. These
are page-target observations, not whole-browser, system or physical-device
utilization. Subframe counters are not separated; workers and popups are outside
the independently collected diagnostic scope. Target counters may include work
in a shared renderer; they do not provide separate per-frame or worker totals.

## Capture environment and boundaries

**Capture environment** distinguishes the requested browser from the engine and
version reported by Playwright. It retains the channel, collector/agent/Playwright
versions and user-agent source. A custom user agent does not change the observed
engine identity. Launch settings include viewport, device scale factor, headless,
mobile/touch and JavaScript settings. Requested CPU/network settings do not prove
an applied host limit or calibrated phone performance.

Logical-processor and device-memory hints are explicitly **page reported**.
Browser privacy controls, emulation and page code can affect them. They do not
verify the execution host's hardware. Shared projections omit raw user-agent,
platform and private runner identity strings.

**Boundary snapshots** links runner-owned setup, step, custom-metric and capture
markers to a completed sample when its segment is known. The marker
and sample have their own timestamps; they are not instantaneous measurements.
Document/navigation changes and counter resets start separate segments. Unknown
document mapping, failed queries and uncertain query windows stay explicit.
The viewer breaks lines across gaps rather than connecting unrelated counters.

## Coverage and overhead

Sampling targets 250 ms, with actual timestamps and clock-query uncertainty.
The sidecar is limited to 1 MiB, 2,048 samples, 4,096 long tasks, 64 segments and
256 boundary markers. Omitted records, failed queries and missed sampling ticks
produce partial coverage. No extra target requests, forced garbage collection,
heap snapshots, script source or task names are collected by this option.

The report records sample-query batch count, total/max elapsed query time and
missed ticks. Each batch can query several protocol counters concurrently.
This is instrumentation wall time, not a measurement of its effect on the page;
it is not subtracted from performance results. Compare runs using the same
capture settings. Large/long journeys and busy renderers can reduce coverage.

Chromium-based browsers provide these native counters. Firefox/WebKit retain
available Playwright identity and page-reported metadata; unsupported native
counters remain unavailable. Native full profiles, worker attribution and
separate subframe/process inventories require different collectors.

Private HTML exports include a bounded runtime table and link to the original
authorized JSON. Public reports receive the validated safe projection under
existing sharing controls. Optional Playwright traces remain a separate capture.

The collector uses the documented [Performance](https://chromedevtools.github.io/devtools-protocol/tot/Performance/)
and [Memory](https://chromedevtools.github.io/devtools-protocol/tot/Memory/) APIs;
[Playwright CDP sessions](https://playwright.dev/docs/api/class-browser#browser-new-browser-cdp-session)
are Chromium-only.
