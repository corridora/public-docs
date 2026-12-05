---
title: AI-assisted setup
description: Give your coding assistant current documentation, a reusable workflow, and tested OpenTelemetry recipes.
order: 15
---
# AI-assisted setup

Give your coding assistant current documentation, a reusable workflow, and tested OpenTelemetry recipes.

Start with [Instrument your project](instrumentation.md). It explains what the assistant needs to inspect, which connection details to supply, and how to verify the result.

- [Node.js and Express](node-express.md): collection for an existing service: request traces, HTTP metrics, and supported Pino/Winston logs.
- [Python and FastAPI](python-fastapi.md): collection for an existing Uvicorn service: request traces, metrics, and Python logs.
- [Agent skill](skills/corridora-instrumentation/SKILL.md): a reusable workflow for assistants that support skills.
- [AI documentation index](/llms.txt): a compact starting point with links to current Markdown documentation.

Integration sources are maintained in [corridora/integrations](https://github.com/corridora/integrations); their README files mirror these public guides. The reusable skill and connection references live in the documentation repository. The corporate site publishes them from the same documentation snapshot. The disposable server tests verify OTLP export to a synthetic receiver; final acceptance requires finding the resulting records in your Corridora organization.
