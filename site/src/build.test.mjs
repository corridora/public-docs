import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { exportProduct, products, readProduct } from './content.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const origin = 'https://docs.corridora.ai';

// Exercise the actual publication artifact, including every catalog and its assets.
for (const base of ['', '/public-docs']) {
  test(`published links resolve with ${base || 'custom-domain root'}`, async t => {
    const temporary = await mkdtemp(join(tmpdir(), 'corridora-docs-test-'));
    const output = join(temporary, 'site');
    try {
      execFileSync(process.execPath, ['site/src/build.mjs', 'build', output], {
        cwd: root,
        env: { ...process.env, PUBLIC_DOCS_ORIGIN: origin, PUBLIC_DOCS_BASE_PATH: base },
        stdio: 'pipe',
      });
      const files = new Set();
      const html = new Map();
      async function visit(directory = '') {
        for (const entry of await readdir(join(output, directory), { withFileTypes: true })) {
          const path = directory ? `${directory}/${entry.name}` : entry.name;
          if (entry.isDirectory()) await visit(path);
          else {
            files.add(path);
            if (path.endsWith('.html') && !path.startsWith('docs-files/')) {
              html.set(path, await readFile(join(output, path), 'utf8'));
            }
          }
        }
      }
      await visit();
      assert.ok(html.size > 80, 'all product pages were rendered');
      assert.ok(![...files].some(path => /^(blog|blog-files)\//.test(path)), 'blog content is no longer published by the documentation site');
      const home = html.get('index.html');
      const bundles = {};
      await t.test('content-hashed bundles, cache headers, and server-rendered pages', async () => {
        for (const extension of ['js', 'css']) {
          const source = await readFile(join(root, `site/src/site.${extension}`));
          const digest = createHash('sha256').update(source).digest('hex').slice(0, 16);
          bundles[extension] = `site.${digest}.${extension}`;
          assert.deepEqual(await readFile(join(output, bundles[extension])), source);
        }
        const headers = await readFile(join(output, '_headers'), 'utf8');
        assert.ok(headers.includes('Cache-Control: public, max-age=60, s-maxage=300'));
        for (const bundle of Object.values(bundles)) {
          assert.ok(headers.includes(`${base}/${bundle}\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable`));
        }
        for (const [path, source] of html) {
          assert.ok(source.includes(`src="${base}/${bundles.js}" defer`), `${path}: shared deferred search script`);
          assert.ok(source.includes(`href="${base}/${bundles.css}"`), `${path}: shared stylesheet`);
          assert.ok(source.includes('<article class="prose">') || path === 'index.html', `${path}: content renders without JavaScript`);
        }
      });
      assert.ok(home.includes('href="https://corridora.ai/blog"'), 'blog links use the EmDash site');
      assert.ok(home.includes(`rel="canonical" href="${origin}${base}/"`));
      for (const [path, source] of html) {
        const product = path.match(/^docs\/([^/]+)\//)?.[1];
        if (product) {
          assert.ok(source.includes(`href="https://corridora.ai/blog?tag=${product}"`),
            `${path}: blog link selects its product tag`);
        }
        const pageUrl = `${origin}${base}/${path}`;
        const tags = [...source.matchAll(/<(?:a|link|img|script)\b[^>]*>/g)].map(([tag]) => tag).join('\n');
        for (const [, attribute] of tags.matchAll(/(?:href|src)="([^"]+)"/g)) {
          const url = new URL(attribute.replaceAll('&amp;', '&'), pageUrl);
          if (url.origin !== origin) continue;
          assert.ok(url.pathname.startsWith(`${base}/`), `${path}: link escaped base path: ${attribute}`);
          let target = decodeURIComponent(url.pathname.slice(base.length + 1));
          if (!target || target.endsWith('/')) target += 'index.html';
          assert.ok(files.has(target), `${path}: missing target ${attribute}`);
          if (url.hash && html.has(target)) {
            assert.ok(html.get(target).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),
              `${path}: missing anchor ${attribute}`);
          }
        }
      }
      for (const product of ['corridora', 'cbt', 'freebin', 'design-system']) {
        const search = JSON.parse(await readFile(join(output, `docs/${product}/search.json`), 'utf8'));
        assert.ok(search.length > 0);
        for (const page of search) {
          assert.ok(page.url.startsWith(`${base}/docs/${product}/`));
          assert.ok(files.has(`${page.url.slice(base.length + 1)}index.html`));
        }
      }
      const css = await readFile(join(output, bundles.css), 'utf8');
      for (const [, asset] of css.matchAll(/url\('([^']+)'\)/g)) {
        assert.ok(files.has(asset.replace(/^\.\//, '')), `missing CSS asset: ${asset}`);
      }
    } finally {
      await rm(temporary, { recursive: true, force: true });
    }
  });
}


test('product exports contain documentation and licensing without blog content', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'corridora-docs-export-test-'));
  try {
    const license = await readFile(join(root, 'LICENSE'));
    for (const product of products) {
      const content = await readProduct(root, product);
      const output = join(temporary, product);
      await exportProduct(content, 'a'.repeat(40), output, license);
      const manifest = JSON.parse(await readFile(join(output, 'manifest.json'), 'utf8'));
      assert.equal(manifest.product, product);
      assert.ok(manifest.files.length > 1);
      assert.ok(manifest.files.every(file => file.path.startsWith('docs/')));
      assert.ok(manifest.files.some(file => file.path === 'docs/LICENSE.txt'));
      assert.deepEqual((await readdir(output)).sort(), ['docs', 'manifest.json']);
    }
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});
