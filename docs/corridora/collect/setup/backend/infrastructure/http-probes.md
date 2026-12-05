# HTTP, DNS, and TLS probe observations

Run an OpenTelemetry HTTP Check receiver from a known network location and send
its metrics to Corridora. The **Infrastructure → Networking** workspace shows
recorded HTTP response codes, check errors, and available phase timings.
Each observation describes a check from that location at its recorded time.

Install Collector Contrib `0.165.0` for your operating system and architecture.
This example uses its alpha
[`http_check` receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.165.0/receiver/httpcheckreceiver/README.md).

## Configure one probe

Choose a read-only health URL you operate or have approval to monitor. Use a
URL with no credentials or sensitive parameters because the receiver includes
the URL in telemetry. Deploy the Collector on a host with network access to the
target and the Corridora OTLP/HTTP endpoint.

Save [http-probes.yaml](examples/http-probes.yaml) and set the endpoint and key
from the [common settings](../../common.md). Set the probe destination,
identity, and vantage point for your installation.

```sh
export CORRIDORA_PROBE_URL="https://service.example.com/health"
export CORRIDORA_PROBE_NAME="service-health"
export CORRIDORA_PROBE_VANTAGE="eu-production"
export CORRIDORA_PROBE_INSTANCE_ID="eu-probe-01"
export CORRIDORA_PROBE_ENVIRONMENT="production"
otelcol-contrib validate --config=http-probes.yaml
otelcol-contrib --config=http-probes.yaml
```

Use a stable probe name and placement label and a distinct instance ID for each
Collector instance. Probe names and vantage points accept up to 128 characters
with letters, digits, spaces, periods, underscores, colons, slashes, and hyphens.
Match the workspace environment filter to the configured resource. Keep this
metrics pipeline separate when adding the receiver to an existing Collector so
the labels describe the intended probe.

## Verify and interpret

1. After two collection intervals, open **Infrastructure → Networking** and
   look for the probe name, vantage point, and destination origin.
2. Confirm that the HTTP response code and timestamps match the expected
   endpoint behavior. The receiver records the request method on response
   status observations.
3. Inspect DNS lookup and TLS handshake timings when available. A cached
   lookup or a reused connection can leave a phase unmeasured. Corridora shows
   that phase as missing in the interpreted series and preserves the raw sample.
4. If observations are missing or stale, check the Collector process, target
   connectivity, exporter logs, and selected scope, then use the
   [collection verification guide](../../verification.md).

The workspace displays the destination origin. Evaluate each probe alongside
its own interval and configuration when checking reachability or comparing a
change. HTTP response codes, check errors, and phase timings are separate
observations. The upstream
[metric definitions](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.165.0/receiver/httpcheckreceiver/documentation.md)
describe the recorded units.
