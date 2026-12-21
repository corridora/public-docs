import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { exportProduct, products, readProduct, validateNavigation } from './content.mjs';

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
      await t.test('nested guides, breadcrumbs, and reading order', () => {
        const python = html.get('docs/corridora/collect/setup/backend/languages/python/index.html');
        const sidebar = python.match(/<aside class="sidebar">([\s\S]*?)<\/aside>/)[1];
        assert.deepEqual([...sidebar.matchAll(/<details open class="active-section"><summary>([^<]+)<\/summary>/g)].map(match => match[1]),
          ['Collect', 'Instrument your stack', 'Backend', 'Languages']);
        assert.ok(sidebar.includes(`<a href="${base}/docs/corridora/collect/setup/backend/languages/python/" aria-current="page">Python</a>`));
        assert.ok(!sidebar.includes('<details open class="active-section"><summary>Cloud platforms</summary>'));
        const crumbs = python.match(/<nav class="breadcrumbs"[^>]*>([\s\S]*?)<\/nav>/)[1];
        assert.ok(crumbs.includes(`<a href="${base}/docs/corridora/collect/setup/backend/">Backend</a>`));
        assert.ok(crumbs.includes(`<a href="${base}/docs/corridora/collect/setup/backend/languages/">Languages</a>`));
        assert.ok(crumbs.includes('<span aria-current="page">Python</span>'));
        assert.ok(python.includes(`rel="prev" href="${base}/docs/corridora/collect/setup/backend/languages/javascript-typescript/"`));
        assert.ok(python.includes(`rel="next" href="${base}/docs/corridora/collect/setup/backend/languages/go/"`));
        const terraform = html.get('docs/corridora/collect/setup/clouds/terraform/index.html');
        assert.ok(terraform.includes('<li><span>Deployment tools</span></li>'), 'categories without landing pages still appear in breadcrumbs');
        const first = html.get('docs/corridora/index.html');
        assert.ok(!first.includes('rel="prev"'), 'first guide has no previous link');
        assert.ok(first.includes(`rel="next" href="${base}/docs/corridora/start/overview/"`));
        assert.ok(!html.get('docs/corridora/3rd-party/corridora/index.html').includes('rel="next"'), 'last guide has no next link');
        assert.ok(!html.get('docs/design-system/index.html').includes('class="pagination"'), 'single-page products need no pagination');
        for (const [path, source] of html) {
          if (!path.startsWith('docs/')) continue;
          const nav = source.match(/<nav class="guide-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
          assert.equal([...nav.matchAll(/aria-current="page"/g)].length, 1, `${path}: exactly one current guide`);
          const article = source.match(/<article class="prose">([\s\S]*?)<\/article>/)[1];
          if (/<h[23] id=/.test(article)) {
            assert.ok(source.includes('<details class="mobile-toc">'), `${path}: contents available on mobile`);
          }
        }
      });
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

test('navigation rejects missing, duplicate, and invalid pages or groups', () => {
  const docs = new Map([['README.md', ''], ['guides/python.md', ''], ['ai/skills/example/SKILL.md', '']]);
  const valid = { items: ['README.md', { label: 'Languages', items: ['guides/python.md'] }] };
  assert.doesNotThrow(() => validateNavigation(valid, docs, 'example'));
  for (const [items, error] of [
    [['README.md'], /Pages missing/],
    [['README.md', 'README.md'], /Duplicate navigation page/],
    [['README.md', '../outside.md'], /Missing navigation page/],
    [['README.md', 'ai/skills/example/SKILL.md'], /Missing navigation page/],
    [[{ label: 'Empty', items: [] }], /Invalid navigation items/],
    [[{ label: 'No target' }], /needs a path or items/],
    [[{ items: ['README.md'] }], /Missing navigation label/],
    [[null], /Invalid navigation item/],
  ]) assert.throws(() => validateNavigation({ items }, docs, 'example'), error);
});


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
