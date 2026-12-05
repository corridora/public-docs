# Backend language setup

[Setup index](../../README.md) · [Backend collection](../README.md) · [Shared configuration](../../common.md)

These guides create real OpenTelemetry spans and export them to Corridora through a local [Collector](../../../collector.md). Start that Collector before running a sample. The examples use OTLP/HTTP on `http://127.0.0.1:4318`; containers must use an address reachable from their own network namespace.

Each language guide separates SDK installation, provider initialization, emission, shutdown, and verification. A configured exporter alone does not instrument a framework, capture standard output, or generate application metrics.

## Choose a guide

| Runtime | Guide | Trace sample | Upstream signal status: traces / metrics / logs |
| --- | --- | --- | --- |
| Python | [Python](python.md) | Manual SDK; optional automatic instrumentation | Stable / Stable / Development |
| Node.js | [JavaScript and TypeScript](javascript-typescript.md) | Node SDK with a manual active span | Stable / Stable / Development |
| PHP | [PHP](php.md) | Manual SDK with an OTLP/HTTP exporter | Stable / Stable / Stable |
| JVM | [Java](java.md) | Autoconfigured SDK with a manual span | Stable / Stable / Stable |
| .NET | [C# and .NET](dotnet.md) | `ActivitySource` with OTLP export | Stable / Stable / Stable |
| Native C++ | [C++](cpp.md) | SDK built with its HTTP exporter | Stable / Stable / Stable |
| Go | [Go](go.md) | Manual provider and context propagation | Stable / Stable / Release candidate |
| Rust | [Rust](rust.md) | SDK and HTTP exporter using matching crates | Beta / Stable / Stable |
| Kotlin/JVM | [Kotlin](kotlin.md) | Java SDK from a Kotlin application | Java SDK: Stable / Stable / Stable |
| Ruby and additional runtimes | [Other languages](other-languages.md) | Complete Ruby trace example and selection guidance | Ruby: Stable / Development / Development |

Status is the upstream OpenTelemetry language project's published signal status, checked on **2026-09-28**, except [Rust](https://opentelemetry.io/docs/languages/rust/), refreshed on **2026-11-22**, and [PHP](https://opentelemetry.io/docs/languages/php/), refreshed on **2026-12-02**. It is not a Corridora product tier, an assertion about every instrumentation library, or a guarantee of compatibility with every runtime version. The Rust example remains pinned to the 0.32.0 trace recipe; the current maturity classification does not upgrade that sample. The separate Kotlin Multiplatform SDK lists all three signals as Development; the Kotlin guide uses the Java SDK on the JVM.

## Start with traces, then add signals deliberately

The runnable samples emit a trace only. Each guide identifies the additional provider, exporter, and logging bridge needed for metrics or logs. An active span can supply a log's trace and span IDs, but the log still needs its own export path.

Use automatic framework instrumentation for inbound requests and supported client/database calls. Add manual spans for work that instrumentation cannot see, such as a pricing calculation or queue task. Initialize the SDK once, before instrumented libraries create clients. Do not combine a second SDK provider with an agent that already owns initialization.

Use resource attributes consistently across signals: `service.name`, `service.namespace`, `service.version`, and `deployment.environment.name`. Keep request IDs, user IDs, raw URLs, and unbounded values out of metric dimensions.

## Export and verify

The local Collector holds the Corridora ingest credential in these examples. For direct export, use HTTPS, the ingest key header, and the endpoint rules in [shared configuration](../../common.md) and the [ingest reference](../../../../reference/ingest.md). A language's programmatic exporter options can override environment variables; follow the specific guide.

The printed trace ID confirms a span was created. Search for it in Corridora and follow the [verification procedure](../../verification.md) to establish delivery. A console message is not automatically an exported log, and a successful SDK shutdown does not establish query visibility.

Retain dependency lockfiles and verify upgrades in a test environment. The versions shown are documented compatibility targets, not instructions to stay on an old release indefinitely.
