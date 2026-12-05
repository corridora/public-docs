# Infrastructure collection

Use a Collector close to the resources it observes. An application SDK creates request telemetry; infrastructure receivers add host, container, and orchestration measurements around those requests.

| Environment | Guide | Example collects |
| --- | --- | --- |
| Docker or Compose | [Docker](docker.md) | Application OTLP and optional Docker metrics and lifecycle events. |
| Kubernetes | [Kubernetes](kubernetes.md) | Application OTLP, node/pod/container metrics, pod logs, and optional cluster state and events. |
| Linux host or VM | [Hosts](hosts.md) | Application OTLP and host metrics; optional application log files. |
| Amazon EC2 | [CloudWatch CPU](aws-ec2.md) | Average CPU utilization for a named instance. |
| HTTP endpoints | [HTTP probes](http-probes.md) | HTTP status and DNS/TLS timings from a named Collector location. |
| Another orchestrator or container runtime | [Other environments](other-orchestrators.md) | A placement and configuration procedure using supported interfaces. |

Start with [common settings](../../common.md). Use the Collector Contrib version specified by each recipe. Receiver stability is separate from the stability of the OTLP transport or your application SDK.

Keep receivers inside the intended network boundary. The local Collector example has no receiver authentication; its export key authenticates only the outgoing request to Corridora. Host filesystem and container-daemon access require separate permissions.

Do not run multiple independent scrapers against the same target unless you intentionally want duplicate measurements. Scale stateless OTLP gateways separately from node-local scrapers and cluster-wide collectors.

Application, database, and broker collectors can run on separate hosts. Keep a database scraper close to its target and preserve each machine's own identity instead of labeling every signal with the gateway host. For automatic session-to-host association, see [host and database context](https://app.corridora.ai/docs/operator/investigate/infrastructure-context); it requires a deployment-authorized infrastructure pipeline in addition to resource metadata.

Finish with [verification](../../verification.md) and retain the exact configuration and versions that passed.
