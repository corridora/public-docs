# Troubleshoot missing or unexpected telemetry

Start by locating the first broken step: collection, export, ingest, visibility, or correlation. A successful HTTP request alone does not prove that a particular record will appear in a particular view.

Keep the response status and body, the generation time, the service name, and one example trace or session ID. Remove credentials and sensitive payload contents before sharing diagnostic material.

## No data after setup

**Symptoms:** onboarding still waits for telemetry, or traces, logs, and metrics remain empty.

1. Confirm the application's instrumentation is enabled and actually produces the signal you expect. An exporter cannot send a log or metric that was never created.
2. Check that the running process loaded the endpoint and key. Restart or redeploy after configuration changes where required.
3. Confirm the destination is the ingest endpoint, not the dashboard URL, and that the protocol and signal path match.
4. Send the independent [quick-start sample](../start/quick-start.md) using the same endpoint and key.
5. Inspect the HTTP status and response body using the [error reference](../reference/ingest.md#http-errors).
6. Select the organization owning that key. Clear unrelated project/service filters and select a time range covering the generated sample.

**Expected result:** a `200` from the sample requests followed by a visible `corridora-quickstart` trace, log, and metric after processing.

If the sample appears but application telemetry does not, focus on instrumentation and export configuration. If it does not appear, focus on delivery, credential status, organization scope, ingest rules, and server-side limits. After correcting the issue, generate a fresh sample and verify again.

## Ingest rejects requests

**Symptoms:** exporter failures, HTTP errors, or repeated retries.

| Observation | Check | Corrective action |
| --- | --- | --- |
| `401` | Header, key secret, recent roll, disabled status, destination | Load an active ingest credential on the actual exporter. A rolled key's old secret is invalid. |
| `403 revoked_ingest_key` | Key revocation | Replace the secret on each producer. |
| `400 invalid_otlp_payload` | Full OTLP envelope and declared encoding | Send the correct signal request; do not send a raw application JSON log. |
| `413` | Batch bytes and individual record size | Reduce batches or captured content and retry a smaller payload. |
| `429 rate_limit_exceeded` | Request volume and `Retry-After` | Batch appropriately, reduce volume, and back off. |
| `429 storage_cap_exceeded` or `subscription_past_due` | Storage and subscription state | Ask an administrator to resolve the capacity or account issue. |
| `429 tenant_queue_full` or `503 tenant_overloaded` | Burst/concurrency and queue pressure | Back off and bound concurrency; investigate persistent overload. |
| Other `503` | Duration and frequency of failures | Retry transient failures with backoff and escalate persistent failures. |

**Verification:** send a fresh small sample after the correction, then check real producer delivery. Retrying a revoked key or unchanged invalid payload cannot repair it. An HTTP `200` from a health check is not equivalent to successful OTLP export.

## Accepted data is missing from a view

**Symptoms:** export succeeds, but expected records are absent or counts differ.

1. Match the record's timestamp to the selected window. Check the producer clock and timestamp units; OTLP nanoseconds are not milliseconds.
2. Confirm organization, project membership, service, and any route/browser/device filters.
3. Search for one exact trace ID from a newly generated operation.
4. Check source sampling, Collector processors, and Corridora ingest rules or exclusions that apply to the signal.
5. For removed spans, inspect **Platform → Ingest rules**, including enabled discard rules and their hit counts. Administrators can use **Preview** or **Check ingestion** to inspect effects. A preview using stored spans replays data that already passed ingest; it cannot recover the original dropped input. Temporary quarantine is available through the dropped-span API rather than a dedicated Dropped Traces page.
6. Read query-limit or partial-result messages and consider retention boundaries.
7. Refresh after processing, especially immediately after first delivery.

**Expected result:** a fresh record with the expected identity becomes visible in an unrestrictive scope. Generate new timestamps and IDs for each verification, then find those records directly. Counts from repeated submissions of the same payload are not a reliable delivery test.

For spans, check that the value is Unix epoch time rather than raw process uptime. For logs without an event timestamp, Corridora uses observation time when supplied; that fallback does not prove when the original event happened. If both timestamps are absent, Corridora retains epoch zero, so check the producer or receiver timestamp configuration. See [timestamp handling](../reference/ingest.md#request-contents).

For metrics, inspect the producer's emitted OTLP type. Corridora stores Gauge, Sum, and explicit-bucket Histogram points; ExponentialHistogram and Summary points are omitted even when the request returns HTTP `200`. Collector acceptance and sent counters do not prove storage of those unsupported points. Configure a supported aggregation or convert before export, then emit fresh measurements. See [supported metric types](../reference/ingest.md#supported-metric-types).

## Service identity or project scope is wrong

**Symptoms:** a service appears under an unexpected name, one component splits into several services, or an organization-wide result disappears under a project.

Check resource `service.name` on every exporter and signal. An ingest-key label or event attribute is not a substitute for the resource identity. Keep `service.version` separate from `service.name`.

Verify the configured service list in **Services → Projects** and **Services → Catalog**. Projects are UI groupings, not automatically created from arbitrary payload attributes. Use [core concepts](../start/concepts.md) to align service, namespace, and environment conventions.

**Verification:** emit a fresh operation from the corrected producer and inspect its resource attributes before reapplying the project filter.

## Browser data does not arrive

**Symptoms:** no sessions or vitals appear after adding the RUM tag.

1. In browser developer tools, check that the agent script loaded successfully with the generated RUM key.
2. Check `window.CorridoraRum.getConsent()` and `getInitializationStatus()`. Pending or denied consent intentionally produces no telemetry. Verify your CMP forwards its current analytics grant, later changes, expiry and withdrawal. Then check Console for CSP or initialization failures.
3. Check Network for requests to the ingest `/v1/logs` and `/v1/traces` paths.
4. Inspect preflight and export responses. The ingest origin must allow the document origin and required headers; the document CSP must allow the script and export origins.
5. Check privacy tools or extensions that may block the requests.
6. Trigger a page visit and an instrumented request, then allow a batching interval and refresh the matching Experience view.

**Expected result:** successful browser exports followed by a session for the configured service. A browser error saying it cannot read the response can reflect CORS even when the endpoint is reachable from a command-line tool.

Apply the configuration in [browser RUM](../collect/browser-rum.md). Verify on a supported browser with developer tools open; closing the page immediately is not a reliable delivery test.

If another browser OpenTelemetry SDK is present, check initialization order and provider/exporter ownership. A deferred Corridora tag can run after a competing synchronous SDK. Follow [existing browser OpenTelemetry setup](../collect/browser-rum.md#coordinate-existing-browser-opentelemetry) and verify both fresh browser logs and traces after changing the order.

## Browser and backend traces do not connect

**Symptoms:** the browser request is visible, but related backend spans are missing or appear in another trace.

1. Confirm the request is instrumented and its destination is eligible for trace propagation.
2. For cross-origin requests, use an exact HTTPS origin in the RUM configuration. Check that the destination accepts `traceparent` in its CORS policy.
3. Inspect the outgoing request for propagated context. Corridora does not inject context into `no-cors` requests or its telemetry exports.
4. Confirm the backend extracts incoming context and uses it as the parent of its server span.
5. Check backend export success, sampling decisions, organization, time window, and service scope.

**Verification:** reproduce one request after the correction and compare its browser trace context with the backend trace. A similar URL or timestamp alone does not establish parentage. Follow the [investigation walkthrough](https://app.corridora.ai/docs/operator/investigate/browser-to-backend) for the expected UI path.

## Duplicate or partial data

**Duplicate telemetry:** look for two SDK initializations, overlapping automatic/manual instrumentation, or simultaneous export paths sending the same producer's records. Choose the intended path and verify fresh operations. Do not depend on server deduplication to repair arbitrary duplicate instrumentation.

**Missing related logs:** confirm the logging integration attaches trace/span context when it emits the log. Plain-text IDs in the message body are not equivalent to standard correlation fields.

**Partial waterfalls:** check sampling, resource timing capture limits, clock differences, request completion, and missing backend export. Browser timings and backend span durations describe different boundaries. Do not add all displayed durations together as though they were sequential.

**Missing replay or Web Vitals:** the current consent-aware release disables console, user-action, interaction and DOM mutation capture, and omits document navigation timing and Web Vitals. Enabling the corresponding flags does not override those gates. Existing DOM recordings can still be partial. See [privacy and lifecycle](../collect/data-privacy.md) for capture limits.

For each case, reproduce a single fresh operation after changing configuration and confirm that the expected relationships are present.

## Prepare a support handoff

Include the affected organization, service, UTC time window, signal, SDK/agent/Collector versions, sanitized configuration, exact error status/body, and one relevant trace or session ID. Explain what you expected and which verification step failed.

Remove keys, authorization headers, tokens embedded in URLs, and sensitive log or browser content. Preserve the unredacted diagnostic material only in an appropriate private location under your control.

Return to the [documentation index](../README.md).
