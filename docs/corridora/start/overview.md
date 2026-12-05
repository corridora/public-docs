# Corridora overview

Corridora combines backend telemetry with real user monitoring (RUM) so you can investigate a problem from an affected browser session through the services involved. It accepts OpenTelemetry traces, logs, and metrics, and uses operational events to put deployments and other changes alongside that evidence.

An investigation can begin with an error, a slow page, a trace, a metric change, or an alert. You narrow the scope, inspect related data, and save the evidence in a thread. Threads let teammates follow the investigation without reconstructing every filter and query.

## Choose your starting point

| Your goal | Start here |
| --- | --- |
| Confirm that your organization can receive telemetry | [Quick start](quick-start.md) |
| Connect an application that already exports OpenTelemetry | [Collector setup](../collect/collector.md) |
| Measure browser performance and errors | [Browser RUM](../collect/browser-rum.md) |
| Run a controlled browser performance test | [Cross Browser Test (CBT)](https://corridora.ai/docs/cbt) |
| Understand the relationship between services and projects | [Core concepts](concepts.md) |
| Investigate an affected browser request | [Browser-to-backend walkthrough](https://app.corridora.ai/docs/operator/investigate/browser-to-backend) |
| Find data that did not appear as expected | [Troubleshooting](../troubleshoot/missing-data.md) |

## How telemetry reaches Corridora

Your backend instrumentation creates telemetry and exports it directly to Corridora or through an OpenTelemetry Collector. The Collector can receive several services' data, batch requests, and apply processing before export. The browser RUM agent sends browser observations to the ingest endpoint.

The ingest credential identifies the organization receiving the data. Resource attributes describe the application that produced it. Trace and span IDs connect related operations; browser session context adds the affected page and session where available.

Successful delivery is the first step. Data must also be inside the selected time range, match the active filters, and survive configured sampling and ingest rules to appear in a particular view.

## Find your way around

- **Observe** contains service overview, dependencies, grouped errors, and alerts.
- **Telemetry** contains traces, logs, metrics, and events.
- **Experience** contains browser overview, vitals, sessions, and pages.
- **Investigate** contains Ask and saved Threads.
- **Platform** contains organization overview, ingest rules, and fan-out.
- **Services** contains the catalog and project configuration.
- **Configuration** contains members, keys, billing, audit logs, and storage.
- **Account → Get connected** shows the ingest endpoint and first-data connection status.

Available actions depend on your role and enabled features. A read-only view does not imply permission to change its configuration. Some capabilities also require a subscription entitlement or Preview enrollment.

## A typical investigation

1. Choose the affected organization, service, and time window.
2. Find an affected page or session in Experience.
3. Inspect the page's recorded network waterfall, then open a recorded session and one of its linked backend traces.
4. Compare slow spans, related logs, and nearby operational changes.
5. Use **Start Investigation** to save observations and notes to a thread.
6. Where needed, use the [investigation APIs](https://app.corridora.ai/docs/operator/investigate/threads#advanced-investigation-apis) to collaborate, share, or curate an incident record and retrospective. These advanced operations are not current thread-page controls.

The [browser-to-backend walkthrough](https://app.corridora.ai/docs/operator/investigate/browser-to-backend) explains this process and how to recognize gaps in the available evidence.

Continue with the [quick start](quick-start.md), or return to the [documentation index](../README.md).
