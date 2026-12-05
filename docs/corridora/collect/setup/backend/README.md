# Backend instrumentation

Backend setup combines three separate choices:

1. [Language instrumentation](languages/README.md) creates application traces, logs, and metrics.
2. [Service instrumentation](services/README.md) observes database, cache, and messaging calls or scrapes the service itself.
3. [Infrastructure collection](infrastructure/README.md) receives application telemetry and records host, container, or Kubernetes signals.

Use [APM](apm/README.md) to connect these signals into a request-level investigation or integrate an existing monitoring setup.

Start with the [common connection settings](../common.md), keep stable service identity across all application signals, and finish with [verification](../verification.md). Deploying a Collector alone does not add spans to application code.

Return to the [setup index](../README.md).
