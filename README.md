# Corridora public documentation

Published documentation is organized by product. Each product owns its guides, examples, and downloads. Blog articles are managed in the separate [EmDash blog](https://corridora.ai/blog).

- [Corridora](docs/corridora/README.md)
- [Cross Browser Test](docs/cbt/README.md)
- [Design System](docs/design-system/README.md)
- [Freebin](docs/freebin/README.md)

## Build and verify

Use Node.js 24.22.1 or a supported newer release. Install from the lockfile and validate the sources before building. The output directory must be new so the build cannot accidentally mix with an earlier artifact.

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run build
```

The static site is written to `dist/`. `PUBLIC_DOCS_BASE_PATH` controls a project path such as `/public-docs`. `PUBLIC_DOCS_ORIGIN` controls the HTTPS host for canonical links and sitemaps. Use the actual hosting values for deployment. The site has docs under `/docs/<product>/` and raw guide/example downloads under `/docs-files/<product>/`. The root page links to each product. Each product has a scoped search index and sitemap. Blog links point to the separate EmDash site.

All page content and navigation render to HTML during the build. JavaScript adds search and menu behavior. Shared CSS and deferred JavaScript use content-hashed filenames for safe caching across releases. The generated `_headers` requests one-minute browser and five-minute shared caching for pages, and one-year immutable caching for those versioned bundles on compatible hosts. GitHub Pages supplies its own cache headers.

The GitHub Pages workflow deploys automatically only after a pull request merges into `main`, using `https://docs.corridora.ai` and an empty base path. For a local preview, build to a new directory and serve it with an HTTP server; search loads the generated indexes over HTTP. `npm test` checks every generated page link, heading anchor, search route, and stylesheet asset for both root and `/public-docs` deployments.

The static site uses Corridora's Brand Pack V4 palette with system fonts, a product directory, responsive guide navigation, heading contents, and search across all four products. Existing Corridora, CBT, and Freebin brand artwork is vendored in `site/assets/` so publication does not require another repository. The site does not bundle or load third-party fonts. Guide content remains readable without JavaScript.

## Consume one product

```sh
npm run export -- corridora /tmp/corridora-public-content
```

Run this from a committed source revision. The export creates `docs/` and `manifest.json`. The manifest identifies the product and Git revision and lists each exported file and its SHA-256 digest. The export includes `docs/LICENSE.txt`, with any third-party notices retained in their respective product files. Consumers pin that revision and validate the manifest before rendering. For hosted documentation, link directly to the matching `/docs/<product>/` URLs. Keep authenticated documentation in the application that owns it.

## Publish content

`docs/<product>/navigation.json` identifies the product and guide entry point. Keep downloads and example assets in that product's folder. Cross-product references use published links. Drafts, internal reviews, customer data, and private author metadata belong in the private editing workflow. Use synthetic data in runnable examples. The renderer handles Markdown and escapes inline HTML.

The navigation file's `items` array controls sidebar order and nesting. A string names a Markdown page relative to the product directory. An object supplies a custom `label`, an optional page `path`, and optional nested `items`:

```json
{
  "product": "example",
  "title": "Example",
  "home": "README.md",
  "items": [
    { "label": "Overview", "path": "README.md" },
    {
      "label": "Get started",
      "items": ["quickstart.md"]
    },
    {
      "label": "Guides",
      "path": "guides/README.md",
      "items": [
        { "label": "Languages", "items": ["guides/python.md"] }
      ]
    }
  ]
}
```

List every published Markdown page exactly once; downloadable `SKILL.md` files are excluded. The build rejects missing pages, duplicate entries, empty groups, and broken navigation paths. Groups can nest to match the documentation hierarchy. A group with a `path` shows its landing page as an Overview link. The current page's groups open automatically, and breadcrumbs follow the same hierarchy. Previous/next links follow the listed order, visiting each group's landing page before its children. New guide files therefore need a matching navigation entry. On smaller screens, page contents appear in an expandable “On this page” menu above the article.

The Pages workflow builds pull requests targeting `main` with read-only permissions. On a push to `main`, it first verifies through the GitHub API that the exact commit is the merge result of a pull request into this repository's `main` branch. Only then does it build and deploy the validated static artifact. Direct pushes without a matching merged pull request fail this gate; unmerged closed pull requests and manual dispatches do not publish the site. To roll back, open a pull request reverting to the prior source revision.

## License

Corridora-owned documentation, examples, and site tooling are available under the MIT License. Third-party materials retain their respective license terms and attribution. The product notices and integration sources provide details. [MIT license](LICENSE)

## Provenance

Public guide sources came from the existing Corridora documentation repository. The former `hello` article was migrated to [EmDash](https://corridora.ai/blog/posts/hello) with its original slug, author, and publication date; this repository no longer stores or publishes blog content. The Freebin and Corridora notices and CBT third-party notice remain in their respective product directories. Corridora integration examples retain their canonical upstream source information.

Refresh the registered Corridora integration examples by passing a reviewed local integrations checkout to `npm run sync:integrations -- <checkout> --write`. Omit `--write` to check for differences. Review the resulting changes, run the catalog checks, and commit the refreshed guides and downloads together.

All page content and navigation render to HTML during the build. JavaScript adds search and menu behavior. Shared CSS and deferred JavaScript use content-hashed filenames for safe caching across releases. The generated `_headers` requests one-minute browser and five-minute shared caching for pages, and one-year immutable caching for those versioned bundles on compatible hosts. GitHub Pages supplies its own cache headers.
