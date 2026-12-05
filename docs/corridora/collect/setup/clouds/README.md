# Cloud deployment setup

Configure your cloud deployment to deliver instrumented application telemetry to Corridora. A cloud hosting account, a request log, or an enabled provider tracing dashboard does not by itself export application spans to Corridora.

Start with the [shared setup requirements](../common.md), choose your provider below, then run [deployment verification](../verification.md). These recipes describe existing hosting environments; they do not provision a complete production network, TLS configuration, or application authentication system.

Provider commands and capabilities were checked against official documentation on **2026-09-28**. Cloud deployment examples require your own account verification. Replace names, domains, image references, and identifiers before running them.

## Choose a deployment

| Deployment | Guide | Export path |
| --- | --- | --- |
| ECS Fargate API behind CloudFront/ALB | [AWS](aws.md) | Application SDK → OTLP/HTTP → Corridora |
| Cloud Run API | [Google Cloud](google-cloud.md) | Application SDK → OTLP/HTTP → Corridora |
| Container Apps API behind Front Door | [Azure](azure.md) | Application SDK → OTLP/HTTP → Corridora |
| Next.js Node.js route handlers | [Vercel](vercel.md) | Runtime-aware SDK exporter or native Trace Drain |
| Cloudflare-proxied origin or Workers | [Cloudflare](cloudflare.md) | Origin SDK; optional native Worker logs/traces export |
| Akamai delivery property with an API origin | [Akamai](akamai.md) | Origin SDK → OTLP/HTTP → Corridora |
| Repeatable ECS configuration | [Terraform](terraform.md) | AWS provider provisions an instrumented task definition |
| Repeatable Linux Collector configuration | [Ansible](ansible.md) | Host SDK → local Collector → Corridora |

Container recipes assume you have built an application image containing instrumentation. To verify the pipeline with a complete small API, build the [cloud trace-check example](examples/node-api/README.md). For an existing app, use the [language guides](../backend/languages/README.md) and [Docker setup](../backend/infrastructure/docker.md). Merely adding the environment variables below to an uninstrumented image will not create spans.

## Shared export settings

For a standard SDK that supports OTLP environment configuration, use a base endpoint and a secret header:

```dotenv
OTEL_SERVICE_NAME=shop-api
OTEL_RESOURCE_ATTRIBUTES=service.namespace=commerce,deployment.environment.name=production,service.version=YOUR_RELEASE
OTEL_TRACES_EXPORTER=otlp
OTEL_METRICS_EXPORTER=none
OTEL_LOGS_EXPORTER=none
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_EXPORTER_OTLP_ENDPOINT=https://ingest.corridora.ai
OTEL_EXPORTER_OTLP_HEADERS=X-CORRIDORA-KEY=YOUR_BACKEND_INGEST_KEY
OTEL_PROPAGATORS=tracecontext,baggage
OTEL_TRACES_SAMPLER=parentbased_always_on
```

Use your deployment's endpoint if different. `http/protobuf` requires the corresponding exporter package in the application. The recipes initially enable traces only; add metric and log instrumentation before enabling those exporters. SDK support for individual environment variables varies; follow the language guide for options that must be set in code.

Keep the backend key in the provider's secret store. In the same Corridora organization, open **Configuration → Keys → RUM**, choose **Add RUM application**, and select **Save** after entering its service name. The [browser guide](../../browser-rum.md) supplies the script, CSP, and CORS instructions.

## What a connected request means

For an instrumented fetch/XHR request, the browser creates a CLIENT span and sends `traceparent`. The backend extracts it, creates its SERVER span, and exports under the same trace ID. Forwarding infrastructure must preserve the header; an instrumented intermediary may inject its own child context while keeping that trace ID.

Keep the API path uncached during verification. A response served from browser or CDN cache does not create a fresh origin span. Initial HTML navigation occurs before page instrumentation, and resource timing entries for images or stylesheets are not automatically joined backend traces.

Use an eligible, sampled request that reaches your backend as the acceptance test. A session is a group of browser observations, not necessarily one trace for every action. Repeat the test on the deployed hostname: local success does not establish that CDN, gateway, or WAF rules preserve context.

## Deployment acceptance

1. Confirm the application starts with instrumentation and a stable service name.
2. Confirm HTTPS egress to Corridora and a current ingest key.
3. Keep browser, application, and any intermediate Collector sampling aligned for the test.
4. Check the actual API request's `traceparent`, backend context extraction, and stored spans in Corridora.
5. Test cold starts, graceful termination, authenticated requests, and cross-origin preflights.

Continue with [verification](../verification.md), or return to [setup](../README.md).
