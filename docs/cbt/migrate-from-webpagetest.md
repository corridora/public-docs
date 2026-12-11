# Move from the WebPageTest API to the CBT API

Move your browser-test automation to the CBT API for Cross Browser Test
(CBT). Keep the core performance metrics and testing workflows you rely on, with
a clearer reporting UI and direct Corridora support.

CBT is built on Telescope by Cloudflare. You can run the same kinds of core
performance checks from the browser or through the API, then inspect their saved
reports in one UI. [Try CBT](https://app.corridora.ai/cbt) ·
[Explore a demo report](https://app.corridora.ai/cbt/demo)

## Keep your core metrics and workflows

- Measure LCP, CLS, FCP, TTFB, and other recorded browser timings.
- Inspect request waterfalls, request counts and sizes, screenshots, filmstrips,
  video, and browser output when captured.
- Repeat a configuration up to 10 times and include a repeat view.
- Script journeys with navigation, CSS click, and CSS wait actions.
- Request a Lighthouse audit for performance, accessibility, best practices,
  and SEO, and review its scores and selected findings in Insights.
- Submit batches of URLs with up to 20 total runs and track or cancel their work.

Use the [feature comparison](https://corridora.ai/cbt/features#comparison)
to check the currently available browser and device coverage and diagnostics
for the workflows you are moving.

## Update your integration

1. Create and verify a Corridora account, then create an authorized Corridora API
   key. Keep it in your CI or shell secret store.
   [Create an account](https://app.corridora.ai/signup?product=cbt) ·
   [Manage API keys](https://app.corridora.ai/platform/keys)
2. Read `GET https://api.corridora.ai/web/api/v1/cbt/locations` for
   configured location slugs and access rules. Check the selected location's
   browser inventory in the browser UI, then choose an installed browser for
   your request. Use that same location when validating the integration.
3. Translate your existing test configuration into the CBT API's JSON
   fields. Send **`X-CORRIDORA-API-KEY`** on authenticated API requests. It is a
   Corridora credential; keep it out of headers sent to the website under test.
4. Store the server-generated `testId` returned by the `202` submission response.
   Update polling to `GET /web/api/v1/cbt/runs/{testId}` and cancellation
   to `POST /web/api/v1/cbt/runs/{testId}/cancel`.
5. Follow the publication state until upload is verified. Use the saved
   `publication.resultId` to open
   `https://app.corridora.ai/cbt/results/{resultId}` or read the authorized
   result at `GET /web/api/v1/cbt/tests/{resultId}`. Map your result parser
   to the returned metadata and declared artifacts.

For example, replace the location placeholder with a currently available slug:

```sh
curl --fail-with-body -X POST \
  -H "X-CORRIDORA-API-KEY: ${CORRIDORA_API_KEY}" \
  --json '{"url":"https://example.com/","location":"<location-slug>","browser":"chromium","runCount":3,"repeatView":true}' \
  https://api.corridora.ai/web/api/v1/cbt/runs
```

The browser is an example; choose an installed browser from the location's
inventory. Both the UI and API use the same workspace allowance. The response
includes `acceptedCharge`, the units reserved for the accepted test. Use the
[API examples](README.md#run-a-test-with-the-api) for scripting, saved test
configuration, public reports, custom capture settings, and bulk submissions.

## Validate your performance checks

Match browser engine, location, viewport, connection, and cache state when
moving a test. Check metric definitions, units, and scripted-step scope before
carrying over thresholds. Run representative pages through your updated client
and review their metrics, waterfall, and visual artifacts in CBT. This gives
you a measured baseline for future changes.

Personal and Free organization workspaces receive Pro CBT run allowances of
100 units per day and 1,000 per month through **March 31, 2027, New York time**.
Standard Registered run limits of 25 units per day and 100 per month resume at
midnight on April 1. See [plans and
retention](https://corridora.ai/cbt/plans) for the current policy.

## Keep existing WPT results

Use the [WPT result importer](import-webpagetest.md) for saved ZIPs, directories,
and JSON API exports. It preserves originals, separates runs/views/steps, and
labels imported metric definitions in the shared CBT report. This result
conversion does not provide WPT scheduling API compatibility or script translation.
