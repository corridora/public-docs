# Freebin

[Freebin](https://freebin.org) captures HTTP requests so you can inspect webhooks, debug integrations, and replay traffic. Sign in with your Corridora account, create a private bin, and send requests to its capture URL with an account API key.

These guides are organized from the [Freebin API documentation](https://freebin.org/docs) and [quickstart](https://github.com/corridora/freebin/blob/main/QUICKSTART.md).

## Getting started

- [Capture your first request](quickstart.md): create a bin, send a request, and inspect the capture.
- [Authentication](authentication.md): Corridora sign-in, account API keys, browser sessions, and bin access.

## Requests and bins

- [Capture and inspect requests](capture.md): capture endpoints, retained history, and inspector filters.
- [Bin configuration and response rules](configuration.md): portable configuration and conditional responses.
- [Replay and forwarding](replay.md): preserve the original capture while recording outbound attempts.

## Tools and APIs

- [Command line tool](cli.md): create bins, watch traffic, assert webhook arrivals, and forward to localhost.
- [MCP and OAuth](mcp.md): connect assistants, search captures, summarize traffic, and inspect forwarding outcomes.
- [REST API reference](api.md): endpoint descriptions, authentication requirements, client examples, and errors.
- [OpenAPI specification](https://freebin.org/openapi.yaml), [bin configuration schema](https://freebin.org/schemas/bin-config.v1.json), and [CLI download](https://freebin.org/freebin.mjs).

## Limits

- [Service limits and retention](limits.md): capture rates, body sizes, storage, rules, and outbound delivery limits.

Use the [read-only public demo](https://freebin.org/demo) to explore the inspector. Owners can invite collaborators with specific permissions or issue revocable, read-only public links. [Freebin 3rd Party Notices](3rd-party.md)
