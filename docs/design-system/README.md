# Corridora Design System

The design system provides the Svelte components, tokens, and styles shared by Corridora, Cross Browser Test, and Freebin. Product applications own their pages and server integrations.

## Install

After the package is released, install a specific published version and keep it in your project lockfile.

```sh
npm install @corridora/design-system
```

Use the package’s documented component exports and import `@corridora/design-system/styles.css` in your application stylesheet or root layout. Use `@corridora/design-system/tokens.css` when you only need design tokens. The package README for your installed version lists supported exports.

## Compose components

Give form controls visible labels. Pass data and callbacks from the host application. Keep routing, session loading, and API calls in that application. Check keyboard interaction, focus, and light and dark themes in the assembled page.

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
