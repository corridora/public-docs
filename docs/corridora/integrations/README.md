# Integration examples

These integrations configure OpenTelemetry collection on an **existing server** and forward the data to **Corridora**. The canonical source is [corridora/integrations](https://github.com/corridora/integrations). Each integration has a Bash `setup.sh`, `env.example`, instrumentation agent, and README mirrored exactly to its guide.

- [Node.js + Express](../ai/node-express.md): an existing CommonJS systemd service; request traces, HTTP metrics, and supported Pino/Winston logs.
- [Python + FastAPI](../ai/python-fastapi.md): an existing Uvicorn service and virtualenv; request traces, metrics, and Python logs.
- [WordPress + Apache](wordpress-php-apache/README.md): an existing site using mod_php or a named PHP-FPM pool; request and database traces.

Clone the whole repository on the server. Copy the selected `env.example` to a private file, select the existing service and runtime paths, and load the Corridora ingest key through your secret mechanism. Run `setup.sh --config /path/to/server.env --dry-run` as root to inspect the plan, then omit `--dry-run` to install collection and restart the named service. Read the selected guide before applying changes.

Setup installs a dedicated local Collector with authenticated HTTPS export to Corridora, adds runtime instrumentation and scoped startup configuration, and preserves application source. It does not create an application, WordPress site, database, Docker lab, or sample workload. `--rollback` restores the saved startup configuration; installed dependencies and queued data remain.

Edit sources in the integrations repository, then run this repository’s `npm run sync:integrations -- <integrations-checkout> --write` to update the public guides and registered downloads. Credentials and runtime files are excluded from publication. The repository's disposable server tests verify export to a synthetic HTTPS receiver; verify actual storage separately in your Corridora account.
