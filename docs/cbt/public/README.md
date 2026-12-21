# Public Cross Browser Test (CBT) routes

Open Cross Browser Test (CBT) from the landing page or any landing alias. Use **Run Test** to choose a location before configuring a browser test.

Choose an available execution location in CBT. An authorized API key can schedule
work at one of those locations.

CBT pages and APIs use `cbt` in their paths. Previous `telescope` paths are removed and return HTTP 404; they do not redirect. Update saved links and API clients to the URLs in this guide.

## Open without a personal account

- **CBT home** is the main entry point for tests and results. [Open CBT](https://app.corridora.ai/cbt)
- **Landing aliases** point to the CBT home and preserve query parameters. [cbt.corridora.ai](https://cbt.corridora.ai/) · [corridora.ai/cbt](https://corridora.ai/cbt)
- **Demo** opens the shared Corridora demo sign-in page. Select **Try demo** to explore an illustrative CBT report in read-only mode. [Try the CBT demo](https://app.corridora.ai/cbt/demo)
- **Select location** lists the locations and their browsers. Available managed locations let you configure an anonymous test; operator-only locations require an administrator. [Select a location](https://app.corridora.ai/cbt/locations)
- **Run Test while signed out** allows 5 daily and 25 monthly test steps after a security check, limited by browser and network across all locations. Keep the browser cookies and report URL to reopen private anonymous results. **Results** requires sign-in for account history. Published public reports remain viewable by URL.
- **Shared report** opens `/cbt/results/<captureId>` when the person who ran the test selected **Make test public** and the report has been published. Use the URL they shared. [Share a public result](../README.md#share-a-public-result)
- **Docs** explains how to run tests from the browser or managed API and read reports. [Read the Cross Browser Test (CBT) guide](https://corridora.ai/cbt/docs) · [Download Markdown](https://corridora.ai/docs-files/public/cbt/README.md)
- **Test workflow** explains configuration, execution locations, saved results, and report access. [Read the test workflow](https://corridora.ai/docs/cbt/architecture)
- **WebPageTest API migration** explains how to move automated tests to the CBT API and review their results in CBT. [Read the migration guide](https://corridora.ai/docs/cbt/migrate-from-webpagetest)
- **Plans** shows run allowances. [View Cross Browser Test (CBT) plans](https://corridora.ai/cbt/plans)
- **3rd Party Notices** links to the maintained copyright and license acknowledgements in the Cross Browser Test (CBT) repository. [Read 3rd Party Notices](https://corridora.ai/docs/cbt/3rd-party)
- **Features** compares CBT and WebPageTest test setup and reports. The result comparison describes available reports and diagnostics. [Compare agents](https://corridora.ai/cbt/features#agent-comparison) · [Compare results](https://corridora.ai/cbt/features#result-comparison)

## Run, progress, and results

- Hosted browser tests can run anonymously or with a Corridora account. Follow **Run Test**, select a location, and use **Configure test** at `/cbt/locations/<slug>/run`. Anonymous tests require a security check; sign in for account allowances, history, and public sharing. [Create an account](https://app.corridora.ai/signup?product=cbt) · [Select a location](https://app.corridora.ai/cbt/locations)
- After submission, shared routing opens `/cbt/locations/<slug>/runs/<runId>` for progress and cancellation. For a multi-run test, the page lists each run. Return using the same Corridora account or, for an anonymous run, the original browser cookie. A published capture shows **Uploaded**. After publication, **View result** opens the private report.
- **Results** opens standalone history for the current workspace. Sign in to browse account history or open an account-owned private report at `/cbt/results/<captureId>`. The Corridora dashboard also has **Experience → Cross Browser Test (CBT)**. [Open Cross Browser Test (CBT) results](https://app.corridora.ai/cbt/results) · [Open the Corridora dashboard](https://app.corridora.ai/)

## Managed API

`GET /web/api/v1/cbt/locations` lists configured location slugs and their run access policies without an API key.

Send a valid `X-CORRIDORA-API-KEY` owned by your account or an organization you’re authorized to use. The same workspace allowance applies to its UI and API runs. Use the `testId` returned when a run is scheduled to check progress or cancel it. [Run limits and introductory Pro allowance](../README.md#test-step-limits)

- `POST /web/api/v1/cbt/runs` schedules one or more runs. Send test options as JSON, or send `testId` and `runType` headers to repeat a retained test you own.
- `GET /web/api/v1/cbt/runs/<testId>` reads the run’s status.
- `POST /web/api/v1/cbt/runs/<testId>/cancel` requests cancellation.

Public reports also have read-only endpoints that accept the published report ID without an API key.

- `GET /web/api/v1/cbt/public/tests/<captureId>` reads report metadata.
- `GET /web/api/v1/cbt/public/tests/<captureId>/artifacts/<filename>` reads an approved report artifact.

See [the managed API examples](../README.md#run-a-test-with-the-api) for request headers and examples.

## Manage saved results

The signed-in Results list has Make public/Make private and confirmed Delete
actions. Use the current workspace and a write-capable API key for mutations:

- `GET /web/api/v1/cbt/tests` lists authorized saved results.
- `GET /web/api/v1/cbt/tests/<captureId>` returns an authorized report and its
  current `visibilityRevision`.
- `PATCH /web/api/v1/cbt/tests/<captureId>/visibility` accepts JSON
  `{ "publicResult": true, "visibilityRevision": 0 }`. Send the revision returned
  by the current report; stale revisions return 409.
- `DELETE /web/api/v1/cbt/tests/<captureId>` immediately revokes access and
  schedules stored-file cleanup. A failed attempt with no capture uses its run
  UUID for deletion. Other runs and consumed allowance stay unchanged.
- `GET /web/api/v1/cbt/tests/<captureId>/trace` loads an explicitly associated
  application trace only with private result access and independent telemetry
  access in the result's organization. Personal/unscoped associations remain
  unavailable. A public report never grants trace access.

These authenticated routes are publicly reachable API endpoints, not anonymous
access. Use `X-CORRIDORA-TENANT-ID` for an organization workspace. See
[run configuration](../run-configuration.md) for fields and private custom metrics.

## CI capture ingestion

`POST https://ingest.corridora.ai/v1/cbt/captures` accepts a native Telescope ZIP
as `application/zip`. Authenticate with an active organization backend ingest key
in `X-CORRIDORA-KEY` (or `Authorization: Bearer <key>`). An optional
`X-CORRIDORA-TENANT-ID` must match that key's organization. Query/API and RUM-purpose
keys do not authorize this endpoint. It accepts uploads without granting report
read access or managed-agent privileges.

A successful response has `verified: true`, `testId`, `organizationId`,
`resultUrl` and `resultsUrl`. Follow the returned workspace link while signed in
to an account authorized for that organization. Failed publication returns an
error; retry the identical ZIP to resume safely. See the
[GitHub Actions setup guide](../run-configuration.md#github-actions).
