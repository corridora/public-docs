# Import WebPageTest results into CBT

Import an existing WebPageTest result to read its recorded measurements in the
Cross Browser Test (CBT) report UI. Imports use your Corridora account and private
result history. They do not execute another browser test or consume test run
units. The importer never fetches remote artifact links from the export.

## Upload a saved result

Export a finished WebPageTest result as JSON containing `data.runs`, or download
a ZIP containing its result files. Send the file with an authorized Corridora
API key. The `X-CORRIDORA-API-KEY` header is required for API-key authentication.
Bearer authentication is not accepted by this import endpoint.

```sh
curl --fail-with-body --request POST \
  --header "X-CORRIDORA-API-KEY: ${CORRIDORA_API_KEY}" \
  --header 'Content-Type: application/json' \
  --data-binary @wpt-result.json \
  https://api.corridora.ai/web/api/v1/cbt/imports/webpagetest
```

For a ZIP, change the content type to `application/zip` and use
`--data-binary @wpt-results.zip`. Personal keys import into Personal by default.
Add `X-Corridora-Tenant-Id: <organization-id>` to select an organization you can
write to. Organization keys use their own organization; view-only keys cannot
import. Browser-session requests require a trusted Origin and a non-demo account.

The response contains `verified: true` and an `imported` list. Each item includes
`testId`, the original run number, `view` (`first` or `repeat`), step number, and
a relative `resultUrl`. Open `https://app.corridora.ai` plus that result path,
or go to **Results** in the same workspace. The report identifies its source as
**WebPageTest import**. Its Metrics tab shows additional WPT measurements and
the conversion limitations. There is currently no browser file-picker import form.

Reports remain private. The importer does not honor ownership, public visibility,
trace associations, or upload/callback instructions contained in a WPT export.
Raw originals and adapter manifests are available only to system administrators;
ordinary report access exposes the approved derived artifacts.

## Supported input and measurements

- JSON API exports must contain individual `data.runs` entries. Averages and
  medians alone are insufficient. Each run's first/repeat views and script steps
  produce independent CBT reports, rather than an invented continuous session.
- Result ZIPs and directories support `testinfo.json`,
  `<run>_[Cached_][<step>_]page_data.json`, the corresponding `_requests.json`
  (also `_request_data.json`), and `_screen.png`, `_screen.jpg`, or `_screen.jpeg`.
  JSON files can be gzip compressed. One enclosing directory is allowed.
  Legacy `IEWPG.txt`/`IEWTR.txt` files alone are not converted.
- A recorded page `date` or test `completed`/`started` timestamp and an HTTP(S)
  target URL are required. Run result codes preserve failed captures too.
- Recorded LCP, FCP, CLS, TTFB, load, DOM Content Loaded, TBT, Speed Index,
  transfer size, and request count are mapped when supplied. Missing values
  stay unavailable; measured zero is preserved. Fully Loaded remains a separate
  WPT measurement and is not substituted for the load event.
- Imported CLS, TTFB, and load retain source-defined boundaries. CBT does not
  certify them as native session-window/navigation measurements. TBT and maxFID
  are never substituted for INP. No native browser event arrays are fabricated.
- Request data supplies a conservative HAR with recorded request offsets and
  durations. Unknown HAR phases use `-1`; source TTFB and connection durations
  remain WPT extension fields. Headers, cookies, and bodies are not copied into
  this derived HAR. Invalid/incomplete request timing omits the whole waterfall.
- Local screenshots are displayed. Video, filmstrip timing, traces, custom
  diagnostics, and unrecognized files remain in the preserved original input.
  Remote `images`, `rawData`, and video URLs are never fetched.

The original ZIP or JSON bytes are preserved unchanged alongside a SHA-256
inventory. Directory inputs are packaged with deterministic relative filenames
and unchanged file contents. The adapter keeps a private conversion manifest.

## Convert a local directory or inspect output offline

The operator utility is part of the Corridora product checkout; it is not an
option on the published Telescope agent CLI. With the API package's locked
dependencies installed and its supported Node version, run from the checkout root:

```sh
npm run import:webpagetest --prefix src/web/api -- \
  --input /path/to/wpt-results \
  --output /path/to/new-cbt-import
```

`--input` accepts a directory, ZIP, or JSON file. The output directory must not
already exist and must be outside the input directory. It contains `import.json`
and one artifact directory per run/view/step. Local conversion makes no network
requests, uploads nothing, and keeps the source. Files use private permissions.
It does not start or install a UI.

To explicitly upload the original snapshot after conversion, add:

```sh
--api-url https://api.corridora.ai/web/api/v1/cbt/imports/webpagetest
```

Set `CORRIDORA_API_KEY` in your secret environment. Optionally add
`--tenant <organization-id>`. HTTPS is required except for loopback HTTP during
local testing; redirects are rejected. The CLI prints the server-created CBT
test IDs and saves a private upload receipt. If upload fails, local output remains.

## Limits and retries

Limits are 32 MiB input, 96 MiB expanded ZIP data, 2,000 entries, 16 MiB per JSON
file, 64 MiB total decoded JSON, 50 captures, 8 MiB per screenshot, and 256 MiB
of total output including preserved originals. The workspace history limit also
applies. Unsafe paths, links, ambiguous filenames, encrypted ZIPs, unsupported
compression, failed checksums, and excessive expansion are rejected.

Only one import runs per API process. A busy importer returns `429` and
`Retry-After`; validation failures return `400` or `413`. Storage/index failures
return `503`. A multi-capture upload can finish partially. Retry the exact
original input: the authenticated workspace, source digest, adapter version,
run, view, and step determine stable CBT IDs. Stored objects are verified and
never overwritten. A transferred report returns `409` on an import retry from
its former workspace.

Return to the [CBT guide](README.md) or the
[WebPageTest API migration guide](migrate-from-webpagetest.md).
