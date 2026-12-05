# Public Cross Browser Test (CBT) routes

Open Cross Browser Test (CBT) from the landing page or any landing alias. Use **Run Test** to choose a location before configuring a browser test.

Only Corridora-managed locations execute new tests. API keys schedule work on
those locations; external-agent enrollment and customer-run UIs are postponed.

CBT pages and APIs use `cbt` in their paths. Previous `telescope` paths are removed and return HTTP 404; they do not redirect. Update saved links and API clients to the URLs in this guide.

## Open without a personal account

- **CBT home** is the main entry point for tests and results. [Open CBT](https://app.corridora.ai/cbt)
- **Landing aliases** point to the CBT home and preserve query parameters. [cbt.corridora.ai](https://cbt.corridora.ai/) · [corridora.ai/cbt](https://corridora.ai/cbt)
- **Demo** opens the shared Corridora demo sign-in page. Select **Try demo** to explore an illustrative CBT report in read-only mode. [Try the CBT demo](https://app.corridora.ai/cbt/demo)
- **Select location** lists the locations and their browsers. The location tiles appear grayed out until you sign in to a Corridora account. [Select a location](https://app.corridora.ai/cbt/locations)
- **Run Test and Results while signed out** show a CBT account message with **Log in** and **Create account** links. These open the existing Corridora account pages and return you to the requested CBT page. Private history and run forms require sign-in; published public reports remain viewable by URL.
- **Shared report** opens `/cbt/results/<captureId>` when the person who ran the test selected **Make test public** and the report has been published. Use the URL they shared. [Share a public result](../README.md#share-a-public-result)
- **Docs** explains how to run tests from the browser or managed API and read reports. [Read the Cross Browser Test (CBT) guide](https://corridora.ai/cbt/docs) · [Download Markdown](https://corridora.ai/docs-files/public/cbt/README.md)
- **Architecture** shows central and location services, Cloudflare connections, and the result and telemetry stores. [View the architecture diagram](https://corridora.ai/docs/cbt/architecture)
- **WebPageTest API migration** explains how to move automated tests to the CBT API and review their results in CBT. [Read the migration guide](https://corridora.ai/docs/cbt/migrate-from-webpagetest)
- **Plans** shows run allowances. [View Cross Browser Test (CBT) plans](https://corridora.ai/cbt/plans)
- **3rd Party Notices** links to the maintained copyright and license acknowledgements in the Cross Browser Test (CBT) repository. [Read 3rd Party Notices](https://corridora.ai/docs/cbt/3rd-party)
- **Features** compares CBT and WebPageTest test setup and reports. The result comparison distinguishes available reports from planned CBT insights. [Compare agents](https://corridora.ai/cbt/features#agent-comparison) · [Compare results](https://corridora.ai/cbt/features#result-comparison)

## Run, progress, and results

- Hosted tests require a registered Corridora account. Create and verify your account, then follow **Run Test** to review locations and use **Configure test**. The form opens `/cbt/locations/<slug>/run` on `app.corridora.ai`. Opening a managed run form while signed out takes you to the location selector's CBT account message, with the requested run path retained for sign-in. [Create an account](https://app.corridora.ai/signup?product=cbt) · [Select a location](https://app.corridora.ai/cbt/locations)
- After submission, shared routing opens `/cbt/locations/<slug>/runs/<runId>` for progress and cancellation. For a multi-run test, the page lists each run. Return to that URL using the same Corridora account. A published capture shows **Uploaded**. If the run has a result linked to your account, **View saved result** opens the report.
- **Results** opens standalone history for the current workspace. Sign in to browse history or open a private report at `/cbt/results/<captureId>`. The Corridora dashboard also has **Experience → Cross Browser Test (CBT)**. [Open Cross Browser Test (CBT) results](https://app.corridora.ai/cbt/results) · [Open the Corridora dashboard](https://app.corridora.ai/)

## Managed API

`GET /web/api/v1/cbt/locations` lists configured location slugs and their run access policies without an API key.

Send a valid `X-CORRIDORA-API-KEY` owned by your account or an organization you’re authorized to use. The same workspace allowance applies to its UI and API runs. Use the `testId` returned when a run is scheduled to check progress or cancel it. [Run limits and introductory Pro allowance](../README.md#run-limits)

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
