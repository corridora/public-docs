# Core concepts

Use these concepts to keep telemetry attributable and investigations correctly scoped.

## Organization, project, and service

An **organization** is the account context for telemetry, members, keys, and configuration. Select the organization that owns the ingest credential when looking for its data.

A **service** is an application or component identified in telemetry by the resource attribute `service.name`. Use a stable name such as `storefront-web`, `checkout-api`, or `payment-worker`. Replacing that name with a release ID or container ID fragments the history into different services.

A **project** groups services into a reusable scope inside an organization. Create and manage projects in **Services → Projects** using services from **Services → Catalog**. A project can contain several services, and selecting it restricts views to those services. Removing a project grouping does not delete its services or telemetry.

Projects are configured in Corridora. Adding an arbitrary `project.id` attribute to a payload does not create a project or assign service membership. You can ingest and explore a service without first creating a project.

An **environment** describes where an application runs, for example `production` or `staging`. Set `deployment.environment.name` consistently. An attribute is descriptive metadata; it does not create a separate organization or access boundary.

## Resource attributes

A resource describes the producer of telemetry. Apply the same service identity across the producer's traces, logs, and metrics.

| Attribute | Example | Purpose |
| --- | --- | --- |
| `service.name` | `checkout-api` | Stable application identity |
| `service.namespace` | `commerce` | Logical namespace recorded with the service |
| `service.version` | `2026.09.28.1` | Release or build being observed |
| `deployment.environment.name` | `production` | Deployment environment |

Corridora's project/service scopes use service names. A namespace or environment attribute should not be assumed to disambiguate identically named services in those selectors. Choose names and organization boundaries that give your operators the separation they need.

Resource attributes apply to a group of records. Record attributes describe an individual operation, measurement, or event. For example, the service version belongs on the resource; an HTTP response status belongs on the relevant request span.

Avoid unbounded or sensitive identifiers in metric dimensions. A metric with a unique attribute value for every request can create many separate series.

## Signals

| Signal | What it describes | Useful questions |
| --- | --- | --- |
| Trace | Related spans representing an operation | Where did this request spend time? |
| Span | One timed operation in a trace | Which dependency call was slow or failed? |
| Log | A timestamped record, optionally carrying trace context | What did the application report during the failure? |
| Metric | A measurement or aggregate over time | Did error volume or latency change? |
| Operational event | A named change such as a deployment | What changed near the start of the problem? |
| Browser session | Browser observations associated with a session ID | What did an affected browser experience? |

For Corridora operational events, put a non-empty `event.name` attribute on an OTLP log record. See [operational events](../collect/events.md) for a complete example.

## Correlation

A trace ID identifies a trace. Each span has its own span ID, and a child span records its parent span ID. Context propagation carries the trace context across process and network boundaries so the receiving service can continue the trace.

Related logs need trace and span context attached when the application emits them. Similar timestamps or matching text alone do not establish the same relationship.

Browser-to-backend correlation requires all of the following:

1. Browser instrumentation records the request.
2. The browser is allowed to send trace context to that destination.
3. The destination accepts those headers and continues the context in its server instrumentation.
4. The relevant browser and backend telemetry is exported and retained.

The [RUM setup guide](../collect/browser-rum.md) covers origin configuration. The [investigation walkthrough](https://app.corridora.ai/docs/operator/investigate/browser-to-backend) shows how to follow the resulting relationship.

## Sampling, filters, and retention

Sampling decides which records or traces to collect or retain. Filtering and ingest rules can remove records based on their contents. Retention limits how long stored records remain available. Query limits and current filters affect what a view returns.

These mechanisms can produce different kinds of missing data. A visible log may refer to a trace that was not sampled; a retained metric may describe a period whose individual traces have expired. A partial trace does not prove that the missing service never ran.

Before comparing signals, use the same service scope and time window and check any limit or partial-result messages. See [missing or unexpected telemetry](../troubleshoot/missing-data.md) for diagnostic steps.

Return to the [documentation index](../README.md).
