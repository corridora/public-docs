# Custom metrics

For managed CBT, executable JavaScript custom metrics require a system
administrator using a browser session. The Scripting tab is disabled for other
users. Typed page-value and User Timing API measurements retain their existing
read-only managed API behavior.

Custom metrics collect typed values from the tested page after native measurements
have been saved. Enable **Collect custom metrics** under **Advanced settings →
Scripting**, or pass `customMetrics` through the library/API configuration.
Collection does not add billable test steps.

## Define a measurement

Each definition has a stable ID, name, positive revision, type, optional unit and
**view** or **step** scope. Collection methods are User Timing, a dotted page
property, or browser JavaScript with an explicit return value:

```js
return document.querySelectorAll('img').length;
```

JavaScript runs inside the tested browser. Typed parameters are values available
through `parameters.name`; they are never substituted into executable source.
Return a promise for asynchronous work. Definition source is a function body;
top-level `await` is not supported. JavaScript-disabled captures cannot use custom
metrics. Step scope requires a journey or repeat view.

Change the revision when the meaning of a definition changes. Comparison requires
compatible definition hashes, revisions, units and capture scope; an identical
metric name does not establish equivalence.

## Results and limits

| Result | Meaning |
| --- | --- |
| Success | A finite number, boolean, string or bounded JSON value matching the definition. |
| Null | The definition returned `null`, distinct from zero or false. |
| Unavailable | No value was returned, the page disappeared, masking would change a scalar's type, or collection stopped before this definition. |
| Error | Evaluation, type, JSON, size or document continuity checks failed. |
| Timeout | The active definition exceeded its parent watchdog. |
| Cancelled | The capture was cancelled before or during evaluation. |

The collector accepts at most 20 definitions, 8 KiB UTF-8 source and 16 KiB output
per metric. The parent validates values and checks the size again after secret
redaction. Non-finite numbers, cyclic objects and oversized values are errors.
Known secret numeric/boolean values are masked inside JSON; scalar results become
unavailable if masking would change their declared type.

The definition deadline is two seconds, including diagnostic attachment and
evaluation. Cleanup and network restoration have separate bounded grace periods.
Cancellation interrupts active work. A timed-out or cancelled evaluation closes
the page, preventing delayed code from running in later definitions or journey
steps. Already saved native evidence is retained. A main-frame navigation or
same-URL reload during evaluation invalidates the affected result; remaining
definitions are unavailable for that collection.

## Timing and privacy

Custom code can change the page and is active work. Fresh HTTP requests are
blocked during collection, service workers are blocked for these captures, and
the existing managed egress policy remains in force. The HTTP cache is preserved
for repeat views; collection restores the managed network profile afterward.
Existing page state and cached/local data can still influence custom values.

Private `custom-metrics.json` artifacts retain definition identity, step/view/run,
status and typed output. Collector `browser-custom-metrics-v2` adds parent-clock
duration, capability, cleanup and network-restoration evidence while keeping
artifact version 1. Timing is recorded around user code and instrumentation;
it is not subtracted from native measurements or presented as measured page slowdown.

Authorized scalar summaries are indexed for API/MCP reads without opening ZIPs.
The report's **All Metrics** tab shows available values; arbitrary JSON remains in
the private artifact. Public sharing does not publish custom outputs. Reading or
comparing a saved result never executes its definition.

## WPT compatibility

WPT imports preserve named values from supported JSON and per-view metric files,
including zero, false and null. The original files and code remain inert. Unknown
units and revisions stay unknown; invalid overflowing numbers become errors.

The current native capability profile is **page-context-v1**. `$WPT_REQUESTS`,
`$WPT_BODIES`, `$WPT_ACCESSIBILITY_TREE`, `$WPT_COOKIES` and `$WPT_DNS` are explicitly
unsupported, with no captured source. They are not replaced by empty arrays,
inferred DNS records or similarly named page globals. A native metric is not a
WPT agent execution. WPT named-block source translation is not supported.

[Configure typed parameters](run-configuration.md#script-variables) ·
[Reports and comparison](reports.md#compare-saved-runs)
