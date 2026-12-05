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
