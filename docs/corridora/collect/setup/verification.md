# Verify an instrumentation setup

Verify each hop with fresh data. Collector startup, an application response, and an ingest `200` each prove a different step; none alone proves a complete stored trace.

## 1. Record the expected signals

Before changing a service, write down its organization, service name, environment, release, and intended signals. For example:

| Producer | Expected result |
| --- | --- |
| Instrumented checkout API | One server span and supported client spans per sampled test request. |
| Database receiver | New service metric points at the configured scrape interval. |
| File log receiver | New entries written after collection begins. |
| Browser RUM | A session and eligible network spans from a page visit. |

Start with 100% root trace sampling in a controlled test. Parent-based sampling still follows an incoming parent's decision. Restore your intended production sampling after the acceptance check.

## 2. Check delivery independently

Run the [quick start](../../start/quick-start.md) against the chosen organization. For a Collector path, send the generated payloads to its receiver using the [Collector verification steps](../collector.md#verify-all-three-signals).

Expected result: the current `corridora-quickstart` trace, correlated log, and gauge appear in the appropriate views. If the independent sample fails, diagnose endpoint, key, network, limits, and scope before debugging application-specific instrumentation.

## 3. Exercise the real workload

1. Restart the application with instrumentation initialized before supported libraries load.
2. Perform one known request or job after startup. Trigger a real database or message operation if that is the integration under test.
3. Record the UTC time and any trace ID emitted by your diagnostic code.
4. Allow the configured batching or scraping interval. Flush short-lived producers before they exit.
5. Inspect application and Collector diagnostics for export errors without printing secrets or complete sensitive payloads.

An idle process may produce no application spans. A receiver configured with `start_at: end` needs a new log entry; old contents are not its acceptance test.

## 4. Inspect stored data

In Corridora, select the correct organization and a recent window. Clear unrelated project and service filters before narrowing the search.

- **Traces:** find the operation and inspect service, span kind, duration, parent ID, status, and resource attributes.
- **Logs:** locate the test message and inspect its actual trace/span fields. IDs embedded only in a message string are not a complete correlation setup.
- **Metrics:** find the documented metric prefix, unit, and resource identity. Wait for more than one collection interval to distinguish one successful point from continuing collection.
- **Experience:** locate the browser session and open its waterfall when testing RUM.

Use the [exploration guide](https://app.corridora.ai/docs/operator/explore/telemetry) to interpret query scope and contextual links. Host or database metrics can be related by service/time without being direct evidence for one request.

## 5. Verify propagation through each boundary

For an instrumented browser call, inspect the outgoing `traceparent`, then find its trace in Corridora. Browser and backend spans should share the trace ID. With a forwarding-only proxy, the backend parent should be the browser span; an instrumented proxy inserts its own parent/child relationships.

If you also expect automatic infrastructure context, verify that your deployment provides the authorized infrastructure pipeline, then compare backend host IDs and database CLIENT endpoints with collector resources in the same organization/project. Inspect contextual labels and lookup completeness separately from recorded trace links. Follow [host and database context](https://app.corridora.ai/docs/operator/investigate/infrastructure-context) for the required identity fields.

For backend HTTP calls, exercise two instrumented services and inspect both sides. For queues, confirm that the producer injects context into message metadata and the consumer extracts it before starting work. Batch consumers may use span links; a single forced parent is not correct for every messaging pattern.

Cache hits, static resource loads, and initial HTML navigation do not imply a new backend request connected by the browser agent. Use [APM propagation](backend/apm/propagation.md) for these boundaries.

## 6. Exercise failures and shutdown

In a controlled environment, confirm a representative failed operation has the expected status and sanitized error details. Restart a producer and verify that instrumentation initializes once. Check graceful shutdown and bounded flush time for jobs and functions.

For Collectors, inspect failed exports and queue pressure. The provided queues are in memory unless explicitly configured otherwise. A successful earlier acknowledgement cannot guarantee survival of every crash or downstream outage.

## Acceptance record

Retain the tested runtime, SDK/exporter versions, Collector version, sanitized configuration, test time, and example identifiers. Describe which signals passed and which were intentionally not enabled. Repeat the check after instrumentation, receiver, routing, or sampling changes.

If a check fails, use [missing telemetry](../../troubleshoot/missing-data.md) and the [ingest error reference](../../reference/ingest.md#http-errors).
