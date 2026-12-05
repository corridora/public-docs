const { NodeSDK } = require("@opentelemetry/sdk-node");
const { OTLPTraceExporter } = require("@opentelemetry/exporter-trace-otlp-proto");
const { context, propagation, ROOT_CONTEXT, SpanKind, trace } = require("@opentelemetry/api");

// The exporter and SDK read the standard OTEL_* environment configuration.
const sdk = new NodeSDK({ traceExporter: new OTLPTraceExporter() });
sdk.start();

const http = require("node:http");
const tracer = trace.getTracer("corridora.cloud.trace-check", "1.0.0");
const allowedOrigin = process.env.APP_ORIGIN;

const server = http.createServer((request, response) => {
  response.setHeader("Cache-Control", "no-store");
  if (allowedOrigin && request.headers.origin === allowedOrigin) {
    response.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, traceparent");
  }
  if (request.method === "OPTIONS") {
    response.writeHead(allowedOrigin && request.headers.origin === allowedOrigin ? 204 : 403);
    response.end();
    return;
  }
  const path = new URL(request.url, "http://localhost").pathname;
  if (request.method === "GET" && path === "/healthz") {
    response.writeHead(200);
    response.end("ok");
    return;
  }
  if (request.method !== "GET" || path !== "/api/trace-check") {
    response.writeHead(404);
    response.end();
    return;
  }

  const parent = propagation.extract(ROOT_CONTEXT, request.headers);
  context.with(parent, () => {
    tracer.startActiveSpan("GET /api/trace-check", {
      kind: SpanKind.SERVER,
      attributes: {
        "http.request.method": "GET",
        "http.route": "/api/trace-check",
        "http.response.status_code": 200,
      },
    }, (span) => {
      let ended = false;
      const end = () => {
        if (!ended) {
          ended = true;
          span.end();
        }
      };
      response.once("finish", end);
      response.once("close", end);
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ traceId: span.spanContext().traceId }));
    });
  });
});

server.listen(Number(process.env.PORT || 8080), "0.0.0.0");

let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  const deadline = setTimeout(() => process.exit(1), 10000);
  deadline.unref();
  server.close(async () => {
    try {
      await sdk.shutdown();
      clearTimeout(deadline);
    } catch (error) {
      console.error("Telemetry shutdown failed:", error.message);
      process.exitCode = 1;
    }
  });
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
