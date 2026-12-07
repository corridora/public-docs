# Corridora public documentation and blog

The published documentation and blog source is organized by product. Each product owns its guides, examples, downloads, and approved posts.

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

The static site is written to `dist/`. `PUBLIC_DOCS_BASE_PATH` controls a project path such as `/public-docs`. `PUBLIC_DOCS_ORIGIN` controls the HTTPS host for canonical links, sitemaps, and feeds. Use the actual hosting values for deployment. The site has docs under `/docs/<product>/`, raw guide/example downloads under `/docs-files/<product>/`, and blogs under `/blog/<product>/`. The root page links to each product. Each product has a scoped search index, feed, and sitemap.

The GitHub Pages workflow deploys automatically after changes merge into `main`, using `https://docs.corridora.ai` and an empty base path. You can also dispatch **Public documentation** from `main` with those values for the custom domain. For a local preview, build to a new directory and serve it with an HTTP server; search loads the generated indexes over HTTP. `npm test` checks every generated page link, heading anchor, search route, and stylesheet asset for both root and `/public-docs` deployments.

The static site uses Corridora's Brand Pack V4 palette with system fonts, a product directory, responsive guide navigation, heading contents, and search across all four products. Existing Corridora, CBT, and Freebin brand artwork is vendored in `site/assets/` so publication does not require another repository. The site does not bundle or load third-party fonts. Guide content remains readable without JavaScript.

## Consume one product

```sh
npm run export -- corridora /tmp/corridora-public-content
```

Run this from a committed source revision. The export creates `docs/`, `blog/`, and `manifest.json`. The manifest identifies the product and Git revision and lists each exported file and its SHA-256 digest. The export includes `docs/LICENSE.txt`, with any third-party notices retained in their respective product files. Consumers pin that revision and validate the manifest before rendering. For hosted delivery, link directly to the matching `/docs/<product>/` and `/blog/<product>/` URLs. Keep authenticated documentation in the application that owns it.

## Publish content

`docs/<product>/navigation.json` identifies the product and guide entry point. Keep downloads and example assets in that product's folder. Cross-product references use published links. `blog/<product>/manifest.json` lists approved posts by slug, title, summary, author display name, publication date, optional update date, and Markdown path. Drafts, internal reviews, customer data, and private author metadata belong in the private editing workflow. Use synthetic data in runnable examples. The renderer handles Markdown and escapes inline HTML.

The Pages workflow builds pull requests with read-only permissions and deploys validated changes after they merge into `main`. Manual publication from `main` is also available with the correct origin and project path. Deployment uploads only the validated static artifact. Keep the prior commit or published artifact for rollback.

## License

Corridora-owned documentation, blog posts, examples, and site tooling are available under the MIT License. Third-party materials retain their respective license terms and attribution. The product notices and integration sources provide details. [MIT license](LICENSE)

## Provenance

Public guide sources came from the existing Corridora documentation repository. The `hello` article was imported from Corridora's published blog API, using the public display name and publication date. Its unpublished drafts were kept in the private source. The Freebin and Corridora notices and CBT third-party notice remain in their respective product directories. Corridora integration examples retain their canonical upstream source information.

Refresh the registered Corridora integration examples by passing a reviewed local integrations checkout to `npm run sync:integrations -- <checkout> --write`. Omit `--write` to check for differences. Review the resulting changes, run the catalog checks, and commit the refreshed guides and downloads together.
