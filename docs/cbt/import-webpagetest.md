# Import WebPageTest results into CBT

Read saved WebPageTest measurements in CBT without running another browser test
or consuming test run units. Imports use the selected workspace’s private result
history and storage. Remote artifact links and imported scripts are never run.

## Choose where processing happens

| Mode | Where files are processed | What is saved |
| --- | --- | --- |
| Browser upload or import API | Corridora's server, after workspace authorization | Private CBT reports and exact original input in the selected workspace. |
| Offline operator conversion | Your machine, using the product-checkout utility | A new local directory containing outcomes and converted artifacts. No upload or account is required for conversion after dependencies are installed. |
| Operator conversion with `--api-url` | Local conversion, followed by an explicit hosted upload | Local output remains, and a receipt identifies reports saved in Corridora. |

The browser's **Upload WPT result** action sends the file for storage and
conversion. It does not offer local browser analysis before saving. Hosted imports
retain original bytes; filtering headers/cookies/bodies from the derived waterfall
does not redact the original snapshot. Use [offline conversion](#offline-conversion)
when processing must stay on your machine. The utility writes files and does not
launch a report viewer. Reports appear in Results only after an explicit
authorized upload.

## Upload a saved result

Open **Results → WebPageTest runs**. Select **Personal** or an organization in the
organization selector, check the displayed destination, then choose **Upload WPT
result**. Choose a finished JSON API export containing individual `data.runs`, or
a ZIP snapshot containing the result files and any local media. JSON uploads are
limited to 16 MiB; ZIP uploads to 32 MiB and 50 run/view/step captures.

The receipt lists saved reports and unavailable captures individually. Open a
saved report directly, use **Retry same file** for recoverable failures, or choose
**Refresh saved runs** to reload the library. Refreshing or leaving the page clears
the displayed receipt. Switching organizations clears the selected file and
outcomes. **Stop waiting** cancels the browser request; some reports may already
have been published. Keep the original file and retry it to recover saved IDs.

To upload through the API, use an authorized Corridora key:

```sh
curl --fail-with-body --request POST \
  --header "X-CORRIDORA-API-KEY: ${CORRIDORA_API_KEY}" \
  --header 'Content-Type: application/json' \
  --data-binary @wpt-result.json \
  https://api.corridora.ai/web/api/v1/cbt/imports/webpagetest
```

For ZIP, use `application/zip` and `--data-binary @wpt-results.zip`. Personal keys
import into Personal unless `X-Corridora-Tenant-Id: <organization-id>` selects an
organization they can write to. Organization keys use their own organization;
view-only keys cannot import. This endpoint requires `X-CORRIDORA-API-KEY`, rather
than Bearer authentication. Browser sessions require a trusted Origin and a
non-demo account.

A complete response uses HTTP `200`; partial success uses `207`. Both contain
`adapterVersion: 1`, `verified`, `complete`, `sourceSha256`, `imported` and `failed`.
Each imported item has `testId`, `run`, `view` (`first` or `repeat`), `step`, and
optionally `reused`. Open `/cbt/results/<testId>` in the same workspace; organization
links include `?workspace=<organization-id>`. No report URL from the input is trusted.
`verified` means at least one capture was verified and indexed, not that the whole
batch succeeded. An all-failed response can still contain a structured receipt.

Reports start private. Exported ownership, visibility, callbacks and application
trace associations are ignored. Raw originals and conversion manifests require
system-administrator access. Authorized report readers can view approved derived
artifacts; imported media and browser-trace projections are excluded from public
report links.

## Supported input and measurements

- JSON API exports require individual runs. Averages and medians alone are not
  captures. First/repeat views and script steps become independent reports;
  continuous scripted sessions are not reconstructed.
- ZIPs/directories support `testinfo.json`, `<run>_[Cached_][<step>_]page_data.json`,
  matching `_requests.json` or `_request_data.json`, and `_screen.png`/`.jpg`/`.jpeg`.
  JSON and supported text files may be gzip compressed. One enclosing result
  directory is supported; ambiguous or duplicate source identities are rejected.
- Legacy `<prefix>_IEWPG.txt` and `_IEWTR.txt` are supported independently of JSON
  page/request files. Their page timings use the IEWPG source fields, and request
  offsets/durations use IEWTR fields; unknown phases remain unavailable. A
  recorded epoch in `testinfo.json` or `[test]` `started`/`completed` in
  `testinfo.ini` supplies a missing page clock. An unzoned legacy date is never
  assigned an inferred timezone. Unsupported request records leave their
  waterfall unavailable while preserving the page measurements and originals.
- A recorded page date or test timestamp, and an HTTP(S) target URL, are required.
  WPT result codes preserve failed captures. Measured zero and missing values
  remain distinct.
- Recorded LCP, FCP, CLS, TTFB, load, DOM Content Loaded, TBT, Speed Index,
  transfer size and request count are mapped when present. Fully Loaded remains
  separate from load. Imported boundaries are source-defined; TBT/maxFID are
  never substituted for INP or native browser event arrays.
- Conservative HARs retain request offsets and durations, use `-1` for unknown
  HAR phases, and keep reported TTFB/connection values as WPT extension fields.
  Headers, cookies and bodies are excluded from the derived HAR. Incomplete
  request timing omits the waterfall instead of filling missing intervals.
- Named custom values from supported JSON/per-view metrics files are inert,
  retain their original names and source, and have unknown units/revisions.
  Values and limits follow [custom metrics](custom-metrics.md).

The independent legacy mapping uses the documented source-format positions in
[WPT page data](https://github.com/catchpoint/WebPageTest/blob/master/www/page_data.inc)
and [request data](https://github.com/catchpoint/WebPageTest/blob/master/www/object_detail.inc).
No upstream parser or agent code is embedded.

## Filmstrip, video and browser traces

Supplied PNG/JPEG frames in `video_<prefix>/ms_<timestamp>.jpg` or `.png` retain
actual millisecond timestamps. A JSON `videoFrames` list can identify matching
local frames, their WPT-reported step times and `VisuallyComplete` percentages.
These source percentages are not CBT’s RGB-difference method. The source fields
are described by [WPT’s JSON result generator](https://github.com/catchpoint/WebPageTest/blob/master/www/include/JsonResultGenerator.php).

The red scrubber can align explicitly timed WPT step frames with the request
waterfall and compatible saved comparisons. Filename-only frame timestamps have
an unavailable request-clock alignment. No frame rate, missing frame or offset
is synthesized. A supplied `<prefix>_rendered_video.mp4` can play in **Filmstrip &
Video**, independently of the filmstrip, because its recording offset is
unverified. Remote video/image URLs are not downloaded or reconstructed.

A supplied `_trace.json` can produce a bounded private **Imported browser trace**
table in Insights. It requires exactly one recorded main-frame navigation origin
and projects recognized complete events on that renderer thread. Event starts and
durations are converted from microseconds to milliseconds. Other events, ambiguous
clocks and unsupported formats remain in the original. Nested events are not
summed into CPU utilization, native long-task metrics or Corridora trace IDs.

## Offline conversion

The operator utility belongs to the Corridora product checkout, rather than the
published Telescope CLI. Install the API’s locked dependencies and supported Node
version, then run from the checkout root:

```sh
npm run import:webpagetest --prefix src/web/api -- \
  --input /path/to/wpt-results \
  --output /path/to/new-cbt-import
```

Inputs may be directories, ZIPs or JSON. The new output directory must be outside
the input directory. It contains `import.json` with capture/failure outcomes and
one artifact directory per successful conversion. Files use private permissions.
Local output is yours to retain or remove; hosted retention and deletion do not
remove those files. The utility makes no network requests unless explicitly given:

```sh
--api-url https://api.corridora.ai/web/api/v1/cbt/imports/webpagetest
```

Set `CORRIDORA_API_KEY` in the secret environment; optionally add
`--tenant <organization-id>`. HTTPS is required except for loopback testing.
Redirects are rejected. A bounded `upload-receipt.json` preserves verified IDs and
failures. Partial conversion/publication returns a nonzero CLI exit status while
retaining successful output and the receipt. Imported JavaScript is never executed.

## Limits, retries and retention

Limits are 32 MiB input (16 MiB for JSON), 96 MiB expanded ZIP data, 2,000 entries,
16 MiB per decoded JSON/text file, 64 MiB total decoded JSON/text, 50 captures,
8 MiB per image and 256 MiB output including originals. Media projects at most
512 frames per capture and a recognized MP4 of at most 32 MiB. Trace input is
limited to 50,000 events; at most 2,048 complete events are projected. Timed
projections are limited to one hour. Workspace history limits also apply.
Unsafe paths, links, ambiguous files, encrypted/unsupported ZIPs, failed checksums
and excessive expansion are rejected before publication.

Only one import runs per API process. Busy imports return `429` with `Retry-After`.
Whole-input validation/limit failures return `400`/`413`. Per-capture failures
identify invalid data, interrupted publication, immutable conflicts, deletion or
workspace moves. All-failed batches use `400`, `409`, `410` or `503`; inspect the
receipt even when the HTTP status is an error. Retryable failures explicitly say
so. A malformed archive or JSON envelope is rejected as a whole input.

Retry the exact original file. Stable IDs use the authenticated workspace, source
digest, identity version 1, run, view and step. Conversion revision 2 adds format
support without changing those IDs. Committed artifacts are reverified and reused
unchanged across converter updates; old results are not implicitly migrated.
Interrupted incompatible staging is never overwritten and requires administrator
review or staging expiry. Deleted results cannot be restored by replay; moved
results stay in their current workspace, and replay preserves current visibility.

Original ZIP/JSON bytes and an inventory remain with the saved result until its
ordinary CBT deletion/lifecycle cleanup. Directory packaging preserves contents
and deterministic relative names. Abandoned unpublished staging expires after
seven idle days; retrying touches its expiry. Cleanup preserves every indexed
result, including transferred results. Explicit deletion can tombstone an owned
staged-only result as well as a published one.

Return to the [CBT guide](README.md) or the
[WebPageTest API migration guide](migrate-from-webpagetest.md).
