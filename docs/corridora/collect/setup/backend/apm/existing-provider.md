# Integrate an existing APM pipeline

Begin by identifying what currently creates and exports telemetry. An OpenTelemetry SDK, a vendor distribution built on OpenTelemetry, a proprietary agent, and a cloud telemetry drain have different configuration surfaces.

## Choose a supported migration path

| Current setup | Next step |
| --- | --- |
| Application already exports OTLP to your Collector | Add a Corridora exporter and enable it in the required signal pipelines. |
| Application exports OTLP directly to another destination | Point it at your Collector, then export to both destinations during verification. |
| Vendor SDK/distribution exposes configurable OTLP export | Check its supported signals, headers, protocol, and lifecycle settings; configure Corridora or your Collector. |
| Proprietary agent exposes no supported OTLP export | Keep it isolated or replace it in a staged deployment with the language's OpenTelemetry instrumentation. |
| Hosted cloud drain | Use the cloud guide's supported drain configuration and verify its signal coverage and trace-context behavior. |

The fact that a provider accepts OTLP does not imply it can export historical data as OTLP. These guides configure newly emitted telemetry; they do not migrate stored history, alerts, or vendor dashboards automatically.

## Dual export through a Collector

Start with the [Corridora Collector configuration](../../../../examples/otel-collector.yaml). Add another exporter only if the existing provider offers an OTLP/HTTP endpoint with the illustrated authentication mechanism. Substitute that provider's actual protocol and headers when they differ.

This is an additive configuration fragment. Merge it with existing mappings and replace each pipeline's exporter list; keep its receivers and processors intact.

```yaml
exporters:
  otlp_http/existing_provider:
    endpoint: ${env:EXISTING_OTLP_ENDPOINT}
    headers:
      Authorization: ${env:EXISTING_OTLP_AUTHORIZATION}
    timeout: 30s
    sending_queue:
      queue_size: 128
      num_consumers: 2
    retry_on_failure:
      max_elapsed_time: 300s
service:
  pipelines:
    traces:
      exporters: [otlp_http/corridora, otlp_http/existing_provider]
    logs:
      exporters: [otlp_http/corridora, otlp_http/existing_provider]
    metrics:
      exporters: [otlp_http/corridora, otlp_http/existing_provider]
```

Load the existing destination's endpoint and full authorization value through your secret store. Enable only signals that destination supports. Each exporter has independent delivery state; successful export to one destination does not prove success at the other. This is not an atomic multi-destination write or an exactly-once delivery guarantee.

## Prevent duplicate instrumentation

Inventory startup hooks, Java agents, Node preloads, framework integrations, and manual SDK initialization before changing them. Choose one owner for the application's global providers and each automatic instrumentation boundary.

Do not run two agents that both patch the same HTTP or database calls unless that combination is explicitly supported and tested. Duplicate spans with different IDs will not necessarily be removed by ingest deduplication.

Use one test deployment or a small traffic slice to validate the replacement. Preserve a rollback configuration, including the previously working startup command and credential settings.

## Compare the results

1. Generate fresh requests with known IDs and identify them in both systems.
2. Compare service identity, timestamps, parentage, span names, attributes, and errors.
3. Compare metric type, unit, temporality, aggregation, and sampling before comparing totals.
4. Verify log severity, timestamp, trace context, and redaction.
5. Check exporter failures and limits on both paths over a representative interval.

UI counts can differ because of sampling, aggregation, retention, or how each product groups requests. Use representative stored records to validate transport and meaning before treating count parity as the acceptance condition.

## Cut over

After acceptance, update the intended default exporter path, monitor it, and remove the temporary destination from the appropriate pipelines. Revoke an old credential only after all its producers have migrated. Keep rollback and data-retention requirements separate: removing an exporter does not remove data already stored elsewhere.

Finish with [verification](../../verification.md), and use [access and keys](https://app.corridora.ai/docs/platform-admin/administer/access-and-keys) for Corridora credential rotation.
