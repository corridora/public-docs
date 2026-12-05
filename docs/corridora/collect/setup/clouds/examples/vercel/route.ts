import { context, isSpanContextValid, trace } from "@opentelemetry/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  const active = trace.getSpan(context.active())?.spanContext();
  const valid = active !== undefined && isSpanContextValid(active);
  return Response.json(
    valid ? { traceId: active.traceId } : { error: "No active valid trace context" },
    { status: valid ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
