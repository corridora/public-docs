# Application performance monitoring with Corridora

APM uses application telemetry to explain request latency, failures, and dependency behavior. Corridora receives that telemetry through OpenTelemetry. Install instrumentation in the application runtime, then use a Collector or direct OTLP exporter to deliver it.

## Build a useful first integration

1. Choose the [language guide](../languages/README.md) and initialize instrumentation before supported frameworks and client libraries load.
2. Set a stable service name, version, and environment using [common settings](../../common.md).
3. Enable incoming server and outgoing HTTP/database/messaging instrumentation supported by that runtime.
4. Start with a known application route and record one successful request and one controlled failure.
5. Add custom spans around application work that is not covered automatically.
6. Attach trace/span context to logs using the language's logging bridge.
7. Add request and business measurements through the metrics SDK where useful.
8. Complete [verification](../../verification.md), including storage in Corridora and propagation into a second service.

The initial language examples identify which signals they enable. Installing a tracing exporter does not enable all metrics or logs, and a database client span does not expose every operation inside the database server.

## Add custom spans deliberately

Create a span for a meaningful operation, such as `checkout.calculate_total` or `inventory.reserve`. Give each span a bounded name; put changing values in reviewed attributes instead of building the name from a customer ID or complete URL.

Use the currently active request context as the parent. End the span when the operation finishes, including failure paths. Record an exception and error status according to the SDK and instrumentation convention; retain a sanitized description that explains the failure without copying secrets.

Use automatic instrumentation for boundaries it already covers. Adding another manual server or database span around the same operation can create confusing duplicates. Manual spans are useful for the application work between those boundaries.

## Correlate the signals

Traces explain individual sampled operations. Metrics show measurements across time. Logs capture specific application records. Compare service, version, environment, and time scope before joining the evidence conceptually.

Use [context propagation](propagation.md) for incoming requests, outgoing calls, asynchronous work, and queues. Browser correlation also requires the [RUM agent](../../../browser-rum.md) and a supported propagation path into the backend.

In Corridora, open a trace, inspect its longest relevant spans and errors, then follow logs carrying the same trace context. Compare nearby [deployment events](../../../events.md) and service metrics. A metric point related only by time and service does not prove that one request caused it.

## Existing monitoring agents

Use [the existing-provider guide](existing-provider.md) to choose between an existing OpenTelemetry pipeline, a vendor distribution that supports OTLP export, or a staged replacement. Avoid starting two competing global OpenTelemetry SDK providers in the same process.

For day-to-day investigation after setup, continue to [explore telemetry](https://app.corridora.ai/docs/operator/explore/telemetry) and [browser-to-backend investigation](https://app.corridora.ai/docs/operator/investigate/browser-to-backend).
