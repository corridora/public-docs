# Corridora Design System

The design system provides the Svelte 5 components, tokens, and styles shared by Corridora, Cross Browser Test, and Freebin. Product applications own their pages and server integrations.

## Install

Install the package and keep the resolved version in your project lockfile.
The current package requires Svelte `^5.57.3` and Node.js `^24.22.1 || >=26.12.1`.

```sh
npm install @corridora/design-system
```

Import components from `@corridora/design-system` or their explicit paths, such
as `@corridora/design-system/components/Panel.svelte`. Import
`@corridora/design-system/styles.css` in your application stylesheet or root
layout. Use `@corridora/design-system/tokens.css` when you only need design tokens.
Check the installed package's `exports` map for supported entry points.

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

### Panels and tabs

`Panel` supports `default`, `subpanels`, `table`, and `nested` variants. Supply
`title`, `subtitle`, and the `leading`, `actions`, and `footer` snippets as needed.
The subtitle appears in a help tooltip beside the heading.
Panel headers use semantic highlight and border tokens that follow the theme.
Use `ariaLabel` to name a panel when its title is absent.

Use `SubPanel` for nested settings groups. Set `collapsible` and bind `expanded`
to control disclosure; set `expanded` to `false` initially for a closed panel.
The optional `overlay` mode opens the body over following content while keeping
the collapsed layout height.

`Tabs` takes items with `id`, `label`, optional `ariaLabel`, and optional
`disabled`. Bind `value` to the selected ID and supply a `panel` snippet to render
each tab's content. Arrow keys, Home, and End navigate enabled tabs; disabled tabs
are skipped. Use native fieldsets and legends to group related controls within a
tab.

```svelte
<script lang="ts">
  import { CheckboxField, NumberField, SubPanel, Tabs } from '@corridora/design-system';

  let expanded = $state(false);
  let selected = $state('general');
  let attempts = $state<number | undefined>(1);
  let debug = $state(false);
  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'capture', label: 'Capture' },
  ];
</script>

<SubPanel title="Advanced settings" collapsible bind:expanded>
  <Tabs {tabs} bind:value={selected} label="Advanced settings">
    {#snippet panel(tab)}
      {#if tab.id === 'general'}
        <fieldset>
          <legend>Runs</legend>
          <NumberField label="Number of attempts" bind:value={attempts} min={1} max={10} />
        </fieldset>
      {:else}
        <CheckboxField label="Enable debug logging" bind:checked={debug} />
      {/if}
    {/snippet}
  </Tabs>
</SubPanel>
```

For panels rendered elsewhere, set `externalPanels` and supply a stable,
instance-unique `idPrefix`. The host renders each panel with
`id="<prefix>-panel-<encoded-id>"`, `role="tabpanel"`,
`aria-labelledby="<prefix>-tab-<encoded-id>"`, and `tabindex="0"`, and hides
inactive panels. Encode the tab ID with `encodeURIComponent`. Host code owns
revealing the correct tab when a field has a validation error.

### Form labels and help

Fields use inline help by default. Set `hintDisplay="tooltip"` with `hint` to
place a help control beside a visible label. `CheckboxField` places the help
control beside its checkbox or switch label, including when the input is disabled.
Descriptions remain available to assistive technology, and validation errors
remain visible.

```svelte
<script lang="ts">
  import { CheckboxField } from '@corridora/design-system';
  let captureBodies = $state(false);
</script>

<CheckboxField
  label="Capture response bodies"
  hint="Include response content in the saved capture."
  hintDisplay="tooltip"
  bind:checked={captureBodies}
/>
```

For custom controls, use `FormField` with a matching control `id` and connect
`aria-describedby` to `<id>-hint` and `<id>-error` when supplied. Use `Tooltip`
directly for help on other elements. Its default help button supports hover,
focus, click to pin, and Escape to dismiss.

### Edit destination headers

`DestinationHeaders` edits a bindable `DestinationHeaderRow[]` list with header
name/value inputs, add/remove controls, and a **Sensitive** checkbox. It accepts
`label`, `hint`, `disabled`, and `maxHeaders` (default 32).

```svelte
<script lang="ts">
  import { DestinationHeaders, type DestinationHeaderRow } from '@corridora/design-system';
  let headers = $state<DestinationHeaderRow[]>([
    { key: 'Accept-Language', value: 'en-US', sensitive: false, valueMode: 'replace' },
  ]);
</script>

<DestinationHeaders label="Request headers" bind:rows={headers} maxHeaders={50} />
```

Hosts own validation, serialization, and storage. `sensitive` masks the input;
the host must implement encryption, persistence, and exclusion from saved
artifacts as needed. For a stored secret, use `valueMode: 'keep'` and an empty
`value`. The editor locks that row's name, value, and sensitivity until the user
chooses **Replace stored value**, which switches to `replace` and clears the
value for editing.

### Show status and progress

`StatusBadge` accepts `label`, `tone`, `dot`, and `progress`. Tones are `neutral`
(the default), `good`, `warning`, `critical`, and `info`. The dot is shown by
default; set `dot={false}` to hide it. Set `progress` for a pulsing brightness
effect while work is active, and update the label and tone when the state changes.

```svelte
<script lang="ts">
  import { StatusBadge } from '@corridora/design-system';
  let { running }: { running: boolean } = $props();
</script>

<StatusBadge
  label={running ? 'Running' : 'Complete'}
  tone={running ? 'info' : 'good'}
  progress={running}
/>
```

### Highlight feature headings

`FeatureSection` accepts a title string or array of lines, an optional matching
`highlight`, and a description string or array of lines. The highlight can be a
phrase or the entire title. It matches the first exact occurrence in each title
line; unmatched text stays unchanged.

```svelte
<script lang="ts">
  import { FeatureSection } from '@corridora/design-system';
</script>

<FeatureSection
  title="Explore every request"
  highlight="Explore every request"
  description="Inspect timing, headers, and captured content."
/>
```

Choose `layout="stacked"`, `"split"`, or `"columns"`; `spacing="sm"`, `"md"`,
or `"lg"`; and `tone="default"`, `"sunken"`, or `"signal"`. The `lead` and
`children` snippets supply additional copy and content. Optional `footnote` and
`footnoteLink` add supporting text and a link below the section.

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

When changing components or gallery examples, run `npm run check`,
`npm run evals`, `npm run build`, and `npm run build:gallery` from that checkout.

## Inspect HAR requests

`HarWaterfall` accepts a HAR document from the host application and uses the
published `@corridora/waterfall` package. Use the caret beside a request to
expand its details inline, or the browser icon to open an independent panel.
Multiple panels can remain open for comparison.

Panels start on **General**. **Network timing** uses the same phase colors as
the expanded row. **Request** shows request headers followed by the request
body; **Response** shows response headers followed by the response body. HTML
responses are sanitized, and other bodies display as escaped text.

Copy icons beside request details copy the displayed values, including timing
units and line breaks. Text bodies preserve their displayed formatting; HTML
previews copy visible sanitized text. Missing values and redaction-only
placeholders have no copy action. Copy controls support keyboard activation and
announce success or retry feedback without moving focus.

Desktop panels are 500 × 500 pixels with scrollable content. Drag the header to
move a panel, or focus the title and use arrow keys (Shift for larger steps).
The title shows a path of up to 32 characters; hover or focus it for a tooltip
with the full URL. Mobile
panels fill the screen at widths of 600 pixels or less and cannot be dragged.
Use the top-right X, or Escape while the panel has focus, to close it.

Pass the HAR as `har`, or supply a `src` URL for the component to fetch. An
explicit HAR takes precedence over `src`. Replace the HAR object to refresh the
chart; switching captures closes open request panels.

The chart loads after mounting, so `HarWaterfall` can be imported during
SvelteKit server rendering. Supply `label` to name its accessible region.

Corridora-authored design-system source is MIT licensed. The independently
distributed Waterfall package retains its Apache-2.0 license and upstream
Telescope attribution.
