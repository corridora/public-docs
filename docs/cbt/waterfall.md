# Render a HAR with Corridora Waterfall

`@corridora/waterfall` renders HTTP Archive (HAR) request timelines as a
framework-free web component, static HTML, or a standalone report. It is
Corridora's distribution of Waterfall from
[Telescope by Cloudflare](https://github.com/cloudflare/telescope), with upstream
attribution preserved under Apache-2.0.

Hosted CBT does not require installing this package. Use it when embedding an
existing HAR in your own application or generating a report from a capture file.

## Install

```sh
npm install @corridora/waterfall
```

Keep the selected version in your lockfile. Svelte applications can instead use
the Corridora design system's
[`HarWaterfall` component](https://docs.corridora.ai/docs/design-system/#inspect-har-requests),
which adds movable request panels and shared themes.

## Render in a browser application

For a bundler-based browser application, import the stylesheet and custom element,
then assign a HAR object to the element's `har` property:

```js
import '@corridora/waterfall/waterfall.css';
import '@corridora/waterfall';

const chart = document.createElement('waterfall-chart');
document.querySelector('#report').append(chart);
chart.har = har;
```

Here, `har` is the parsed HAR document and `#report` is your application's report
container. Alternatively, set `src` to a HAR URL. Replacing `har` or changing
`src` rebuilds the chart. The URL must be readable by the browser.

The standalone component provides resource-type filters, optional columns,
a timeline scrubber, inline request details, and a single request drawer.
The design-system wrapper provides the separate movable panels used in CBT.

## Render on the server

Use the `/render` entry for Node.js or server-side rendering. It imports neither
browser globals nor CSS:

```js
import { readFileSync } from 'node:fs';
import { renderToHTML } from '@corridora/waterfall/render';

const har = JSON.parse(readFileSync('./pageload.har', 'utf8'));
const chartHtml = renderToHTML(har);
```

Place `chartHtml` inside a `waterfall-chart` element in your HTML template and
link the package's `waterfall.css`. Static HTML and CSS display the timeline
without JavaScript. To enable interactions, also serve and load the package's
`waterfall.js` as a module. Copy these assets from the installed package's `dist/`
directory to your application's public asset directory.

## Generate a report with the CLI

```sh
npx @corridora/waterfall pageload.har report.html
```

The CLI writes `report.html` and a sibling `waterfall/` folder containing the
stylesheet and browser script. Serve the output directory over HTTP for the
interactive report; opening an ES module directly through `file://` can prevent
it from loading.

For a static report that opens directly from disk:

```sh
npx @corridora/waterfall --no-js pageload.har report.html
```

Keep the generated stylesheet folder with the HTML file. Other CLI options are
`--attr`, which keeps the HAR separate and fetches it in the browser, and `--`
in place of the output filename, which writes only the chart element to stdout.
`--attr` requires JavaScript and cannot be combined with `--no-js`.

The package renders the HAR you provide. CBT's public report filtering does not
apply to independently generated reports; review the captured URLs, headers,
cookies, and bodies before sharing the HAR or generated output.

Return to [Cross Browser Test](README.md).
