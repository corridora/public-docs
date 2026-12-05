# Authentication

Corridora owns sign-in, registration, passwords, and user accounts. Start from [Freebin Account](https://freebin.org/account); Freebin completes the browser-bound Corridora handoff and stores its own scoped session.

## Authentication

Send an account API key as `Authorization: Bearer YOUR_API_KEY`. New keys use the `fb_<uuid>` format with a UUID v4. Existing keys remain valid. Keys are scoped to an account, shown only once, individually revocable, and limited to five active keys per account. Capture requests require a key belonging to the bin owner; the designated public demo also accepts its configured public capture key. Browser session cookies do not authenticate capture requests.

Bin-scoped management endpoints also accept an authorized browser session. Anonymous inspector capabilities are accepted by the supported bin-management endpoints as bearer credentials. Visiting the token-bearing `inspectUrl` returned at creation exchanges that capability for a Secure, HttpOnly cookie scoped to the bin’s API path. A `token` query parameter does not authenticate API requests. Collaborators use browser sessions and require the permission for each operation; API keys access owned bins only.

Mutation requests outside capture endpoints must use the service’s origin when an `Origin` header is present. OAuth access tokens authenticate MCP requests; use account API keys for the REST API.

Source: [Freebin API documentation](https://freebin.org/docs) and [Freebin quickstart](https://github.com/corridora/freebin/blob/main/QUICKSTART.md).
