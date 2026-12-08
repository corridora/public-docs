# Corridora Design System

The design system provides the Svelte components, tokens, and styles shared by Corridora, Cross Browser Test, and Freebin. Product applications own their pages and server integrations.

## Install

Install the package and keep the resolved version in your project lockfile.

```sh
npm install @corridora/design-system
```

Use the package’s documented component exports and import `@corridora/design-system/styles.css` in your application stylesheet or root layout. Use `@corridora/design-system/tokens.css` when you only need design tokens. The package README for your installed version lists supported exports.

```svelte
<script>
  import { Button, Panel, StatusBadge } from '@corridora/design-system';
  import '@corridora/design-system/styles.css';
</script>

<Panel title="Request status">
  <StatusBadge tone="good" label="Captured" />
  <Button onclick={() => console.log('Refresh')}>Refresh</Button>
</Panel>
```

`HarWaterfall` uses the separately published `@corridora/waterfall` dependency.
Package installation supplies it; a sibling CBT checkout or separate Waterfall
build is unnecessary. See the [Waterfall guide](https://docs.corridora.ai/docs/cbt/waterfall/)
for framework-free rendering and CLI usage.

## Compose components

Give form controls visible labels. Pass data and callbacks from the host application. Keep routing, session loading, and API calls in that application. Check keyboard interaction, focus, and light and dark themes in the assembled page.

`Panel` supports `default`, `subpanels`, `table`, and `nested` variants. Supply
`title`, `subtitle`, and the `leading`, `actions`, and `footer` snippets as needed.
Panel headers use semantic highlight and border tokens that follow the theme.
Use `ariaLabel` to name a panel when its title is absent.

## Typography and themes

Headings and interface text use the system sans-serif stack. Code and identifiers
use system monospace. The shared stylesheet does not download fonts or bundle
Inter, Saira, or JetBrains Mono font files.

Use `--font-display`, `--font-sans`, and `--font-mono` for the corresponding roles
in application styles. `--font-display` follows `--font-sans` by default. Use the
shared size, weight, spacing, and color tokens to keep components consistent.
Check both light and dark themes with `ThemeSwitcher` in the gallery.

## Explore the component gallery

From a design-system source checkout, install the lockfile dependencies with
`npm ci`, then run `npm run gallery`. The local gallery opens at
`http://127.0.0.1:8111/design-system/` and uses synthetic examples without service
bindings.

Search by component name or filter by category, select a component to try its
example, and expand **Component source** to inspect its implementation. Each
component has a direct route, such as `/design-system/Panel/` or
`/design-system/HarWaterfall/`. The foundation navigation covers color,
typography, spacing, radius, elevation, motion, and iconography.

Run `npm run build:gallery` to produce a standalone static gallery in
`dist-gallery/`. The package build remains separate: `npm run build` produces
the reusable library.

## Inspect HAR requests

`HarWaterfall` accepts a HAR document from the host application and uses the
published `@corridora/waterfall` package. Use the caret beside a request to
expand its details inline, or the browser icon to open an independent panel.
Multiple panels can remain open for comparison.

Panels start on **General**. **Network timing** uses the same phase colors as
the expanded row. **Request** shows request headers followed by the request
body; **Response** shows response headers followed by the response body. HTML
responses are sanitized, and other bodies display as escaped text.

Desktop panels are 500 × 500 pixels with scrollable content. Drag the header to
move a panel, or focus the title and use arrow keys. The title shows a path of
up to 32 characters; hover or focus it for a tooltip with the full URL. Mobile
panels fill the screen. Use the top-right X to close a panel.

Pass the HAR as `har`, or supply a `src` URL for the component to fetch. An
explicit HAR takes precedence over `src`. Replace the HAR object to refresh the
chart; switching captures closes open request panels.

Corridora-authored design-system source is MIT licensed. The independently
distributed Waterfall package retains its Apache-2.0 license and upstream
Telescope attribution.
