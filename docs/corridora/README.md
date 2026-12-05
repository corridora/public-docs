# Public documentation

Learn how Corridora receives OpenTelemetry, connect your application, and troubleshoot OpenTelemetry delivery. These guides and their example downloads are available without signing in. Using Corridora, obtaining credentials, and inspecting stored telemetry still require the appropriate account access.

## Start

- [Overview](start/overview.md): what Corridora does and where to begin.
- [Core concepts](start/concepts.md): organizations, projects, service identity, signals, and correlation.
- [Quick start](start/quick-start.md): send a trace, a correlated log, and a metric using fresh sample data.

### Reference

- [Ingest reference](reference/ingest.md): endpoints, authentication, request formats, and errors.

### Troubleshooting

- [Missing or unexpected telemetry](troubleshoot/missing-data.md): diagnose collection, delivery, visibility, and correlation problems.

### After sign-in

- [Operator documentation](https://app.corridora.ai/docs/operator): exploration, investigations, alert response, and query APIs.
- [Platform administrator documentation](https://app.corridora.ai/docs/platform-admin): organization access, keys, billing, alert configuration, and storage controls; requires the corresponding administrator role.
- [System administrator documentation](https://app.corridora.ai/docs/system-admin): system operations; requires a system-administrator account.

Feature access can depend on your role, subscription, and Preview enrollment. Check the controls and availability messages in your organization before following a feature-specific workflow.

## AI Assisted Setup

- [AI-assisted setup overview](ai/README.md)
- [Instrument your project with an assistant](ai/instrumentation.md)
- [Reusable agent skill](ai/skills/corridora-instrumentation/SKILL.md)

## Integration Examples

- [Integration examples overview](integrations/README.md): runnable recipes with pinned dependencies and verification steps.
- [Node.js and Express](ai/node-express.md)
- [Python and FastAPI](ai/python-fastapi.md)
- [WordPress, PHP, and Apache](integrations/wordpress-php-apache/README.md)
- [Sample telemetry generator](examples/generate-telemetry.py)
- [Collector configuration example](examples/otel-collector.yaml)

## Collect

- [Setup overview](collect/setup/README.md): choose an instrumentation path for your stack.
- [OpenTelemetry Collector](collect/collector.md): receive and export traces, logs, and metrics.
- [Operational events](collect/events.md): record deployments and feature-flag changes alongside telemetry.

### Infrastructure

- [Infrastructure overview](collect/setup/backend/infrastructure/README.md): choose where Collectors run and what they collect.
- [Docker and Compose](collect/setup/backend/infrastructure/docker.md)
- [Kubernetes](collect/setup/backend/infrastructure/kubernetes.md)
- [Other containers and orchestrators](collect/setup/backend/infrastructure/other-orchestrators.md)
- [Terraform](collect/setup/clouds/terraform.md)
- [Ansible](collect/setup/clouds/ansible.md)

### Resources

- [Databases, caches, and message queues](collect/setup/backend/services/README.md): PostgreSQL, SQL Server, Oracle, SQLite, MongoDB, ClickHouse, Redis, Kafka, RabbitMQ, and ZeroMQ.
- [Hosts, servers, and virtual machines](collect/setup/backend/infrastructure/hosts.md)
- [HTTP, DNS, and TLS probes](collect/setup/backend/infrastructure/http-probes.md)

### RUM

- [Browser RUM](collect/browser-rum.md): install the browser agent and configure backend correlation.
- [Browser data privacy](collect/data-privacy.md): collection defaults, URL redaction, masking, and privacy verification.

### Frameworks

- [Node.js and Express](ai/node-express.md)
- [Python and FastAPI](ai/python-fastapi.md)
- [Application performance monitoring](collect/setup/backend/apm/README.md): request tracing, propagation, and existing-provider integration.

### Languages

- [Languages and SDKs](collect/setup/backend/languages/README.md): runtime-specific instrumentation and export setup.
- [JavaScript and TypeScript](collect/setup/backend/languages/javascript-typescript.md)
- [Python](collect/setup/backend/languages/python.md)
- [PHP](collect/setup/backend/languages/php.md)
- [Java](collect/setup/backend/languages/java.md)
- [Kotlin](collect/setup/backend/languages/kotlin.md)
- [C# and .NET](collect/setup/backend/languages/dotnet.md)
- [C++](collect/setup/backend/languages/cpp.md)
- [Go](collect/setup/backend/languages/go.md)
- [Rust](collect/setup/backend/languages/rust.md)
- [Other languages](collect/setup/backend/languages/other-languages.md)

### Cloud providers

- [Cloud deployment overview](collect/setup/clouds/README.md)
- [AWS](collect/setup/clouds/aws.md)
- [Amazon EC2](collect/setup/backend/infrastructure/aws-ec2.md)
- [Google Cloud](collect/setup/clouds/google-cloud.md)
- [Azure](collect/setup/clouds/azure.md)
- [Vercel](collect/setup/clouds/vercel.md)

### CDNs

- [Cloudflare](collect/setup/clouds/cloudflare.md)
- [Akamai](collect/setup/clouds/akamai.md)


## 3rd Party Notices

- [Corridora](3rd-party/corridora.md)
- [Freebin](https://corridora.ai/docs/freebin/3rd-party)
- [CBT](https://corridora.ai/docs/cbt/3rd-party)
