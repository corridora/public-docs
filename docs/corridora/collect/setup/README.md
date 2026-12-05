# Instrument your stack for Corridora

Choose the guide for your application's runtime and deployment. Instrument the application to create traces, logs, and metrics; configure a Collector or exporter to deliver those signals to Corridora.

Start with [connection settings](common.md), then complete the [verification procedure](verification.md). The guides identify the signals each example produces. A working metrics scraper does not establish request tracing, and a trace-only example does not automatically enable logs.

## Infrastructure

- [Infrastructure overview](backend/infrastructure/README.md)
- [Docker and Compose](backend/infrastructure/docker.md)
- [Kubernetes](backend/infrastructure/kubernetes.md)
- [Other containers and orchestrators](backend/infrastructure/other-orchestrators.md)
- [Terraform](clouds/terraform.md)
- [Ansible](clouds/ansible.md)

## Resources

- [Redis](backend/services/redis.md)
- [PostgreSQL](backend/services/postgresql.md)
- [SQL Server](backend/services/sql-server.md)
- [Oracle](backend/services/oracle.md)
- [SQLite](backend/services/sqlite.md)
- [MongoDB](backend/services/mongodb.md)
- [ClickHouse](backend/services/clickhouse.md)
- [Kafka](backend/services/kafka.md)
- [RabbitMQ](backend/services/rabbitmq.md)
- [ZeroMQ](backend/services/zeromq.md)
- [Other databases, queues, and services](backend/services/other-services.md)

- [Hosts, servers, and virtual machines](backend/infrastructure/hosts.md)
- [HTTP, DNS, and TLS probes](backend/infrastructure/http-probes.md)

The [service overview](backend/services/README.md) separates application client spans from server metrics and logs.

## RUM

- [Browser RUM](../browser-rum.md)
- [Browser data privacy](../data-privacy.md)

Browser collection and backend instrumentation must export into the same organization to support the [browser-to-backend investigation workflow](https://app.corridora.ai/docs/operator/investigate/browser-to-backend).

## Frameworks

- [Node.js and Express](../../ai/node-express.md)
- [Python and FastAPI](../../ai/python-fastapi.md)
- [Application performance monitoring](backend/apm/README.md)
- [Context propagation and correlated logs](backend/apm/propagation.md)
- [Integrating or migrating an existing APM setup](backend/apm/existing-provider.md)
- [Runnable integration examples](../../integrations/README.md)

## Languages

- [Python](backend/languages/python.md)
- [PHP](backend/languages/php.md)
- [JavaScript and TypeScript](backend/languages/javascript-typescript.md)
- [Java](backend/languages/java.md)
- [C# and .NET](backend/languages/dotnet.md)
- [C++](backend/languages/cpp.md)
- [Go](backend/languages/go.md)
- [Rust](backend/languages/rust.md)
- [Kotlin](backend/languages/kotlin.md)
- [Other languages](backend/languages/other-languages.md)

The [language overview](backend/languages/README.md) explains SDK coverage and how to choose automatic or manual instrumentation.

## AI

- [AI-assisted setup](../../ai/README.md)
- [Instrument your project with an assistant](../../ai/instrumentation.md)
- [Reusable agent skill](../../ai/skills/corridora-instrumentation/SKILL.md)

## Cloud providers

- [Cloud deployment overview](clouds/README.md)
- [AWS](clouds/aws.md)
- [Amazon EC2](backend/infrastructure/aws-ec2.md)
- [Google Cloud](clouds/google-cloud.md)
- [Azure](clouds/azure.md)
- [Vercel](clouds/vercel.md)

## CDNs

- [Cloudflare](clouds/cloudflare.md)
- [Akamai](clouds/akamai.md)

## Versions and support

The guides are setup recipes, not a promise that every signal is stable in every upstream SDK or service version. Use each guide's version and runtime scope, lock the dependency versions that pass your validation, and verify again after upgrades. The Collector examples use Contrib `0.160.0` unless a guide says otherwise. Development and Preview status describe the relevant component, not a universal Corridora support tier.

Return to the [documentation index](../../README.md).
