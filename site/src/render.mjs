import { Marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { posix } from 'node:path';
import { encodePath, sourceSlug } from './content.mjs';

const publicOrigin = {
  'design-system': 'https://github.com/corridora/design-system',
  cbt: 'https://corridora.ai',
  corridora: 'https://corridora.ai',
  freebin: 'https://corridora.ai',
};
const productUrl = (base, product, slug = '') => (
  `${base}/docs/${product}/${slug ? `${encodePath(slug)}/` : ''}`
);
const headingSlug = (text) => text.toLowerCase().replace(/<[^>]*>/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-') || 'section';

export function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (character) => entities[character]);
}

export function pageTitle(source, fallback) {
  const title = source.match(/^# (.+)$/m)?.[1] ?? fallback;
  return title.replace(/\s+#+\s*$/, '').replace(/[`*_]/g, '').trim();
}

function resolveLink(href, { content, path, base, origin }) {
  if (href.startsWith('#')) return href;
  if (/^\/\/|[\\\u0000-\u001f]/u.test(href)) throw new Error(`Unsafe link in ${content.product}/${path}`);
  if (/^[a-z][\da-z+.-]*:/i.test(href)) {
    if (origin && /^https?:/i.test(href)) {
      const url = new URL(href);
      if (url.origin === origin) {
        const pathname = base && (url.pathname === base || url.pathname.startsWith(`${base}/`))
          ? url.pathname : `${base}${url.pathname}`;
        return `${pathname}${url.search}${url.hash}`;
      }
    }
    if (/^(https?:|mailto:)/i.test(href)) return href;
    throw new Error(`Unsupported link scheme in ${content.product}/${path}`);
  }
  if (href.startsWith('/')) return `${publicOrigin[content.product]}${href}`;

  const [relative, suffix = ''] = href.match(/^([^#?]*)(.*)$/).slice(1);
  const decoded = decodeURIComponent(relative);
  const target = posix.normalize(posix.join(posix.dirname(path), decoded));
  const files = content.docs;
  const found = files.has(target) ? target : posix.join(target, 'README.md');
  if (target.startsWith('..') || !files.has(found)) {
    throw new Error(`Missing link ${href} in ${content.product}/${path}`);
  }
  if (found.endsWith('.md') && !found.endsWith('/SKILL.md')) {
    return productUrl(base, content.product, sourceSlug(found)) + suffix;
  }
  return `${base}/docs-files/${content.product}/${encodePath(found)}${suffix}`;
}

export function renderMarkdown(source, options) {
  const headings = new Map();
  const parser = new Marked({
    gfm: true,
    renderer: {
      heading({ text, depth, tokens }) {
        const slug = headingSlug(text);
        const count = headings.get(slug) ?? 0;
        headings.set(slug, count + 1);
        const id = count ? `${slug}-${count}` : slug;
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
    walkTokens(token) {
      if (token.type === 'link' || token.type === 'image') token.href = resolveLink(token.href, options);
      if (token.type === 'html') token.raw = token.text = escapeHtml(token.text);
    },
  });
  const sourceWithoutFrontmatter = source.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
  return sanitizeHtml(parser.parse(sourceWithoutFrontmatter), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'kbd'],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      h1: ['id'], h2: ['id'], h3: ['id'], h4: ['id'], h5: ['id'], h6: ['id'],
      code: ['class'], img: ['src', 'alt', 'title', 'width', 'height'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowProtocolRelative: false,
  });
}

const productInfo = {
  corridora: { name: 'Corridora', status: 'coming soon', label: 'OpenTelemetry', description: 'Connect your stack. Collect traces, logs, and metrics, and follow them from browser to backend.', start: 'start/quick-start', favicon: 'favicon.svg' },
  cbt: { name: 'Cross Browser Test', status: 'In beta now', label: 'Browser performance', description: 'Run a real browser test. Understand rendering, network requests, and the full page journey.', start: '', favicon: 'cbt.svg' },
  freebin: { name: 'Freebin', status: 'coming soon', label: 'HTTP request inspector', description: 'Capture webhooks, inspect HTTP requests, and debug integrations with replay and forwarding.', start: 'quickstart', favicon: 'freebin.svg' },
  'design-system': { name: 'Design System', label: 'Interface foundations', description: 'Build with the components, typography, and design tokens shared across Corridora products.', start: '', icon: '⊞' },
};
const productOrder = ['corridora', 'cbt', 'freebin', 'design-system'];
const arrow = '<span aria-hidden="true">↗</span>';
const statusNote = (info) => info?.status ? `<p class="product-status">${escapeHtml(info.status)}</p>` : '';

export function pageShell({ title, body, base, assets = { css: 'site.css', js: 'site.js' }, canonical = '', sidebar = '', toc = '', mobileToc = '', breadcrumbs = '', pagination = '', product = '', description = '', home = false }) {
  const info = productInfo[product];
  const productLinks = productOrder.map((key) => `<a href="${base}/docs/${key}/"${key === product ? ' aria-current="true"' : ''}>${productInfo[key].name}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}${home ? '' : ' · Corridora Docs'}</title>
<meta name="description" content="${escapeHtml(description || `Guides and reference for ${info?.name || 'Corridora products'}.`)}">
<meta name="theme-color" content="#14273f">
<link rel="icon" href="${base}/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}/${assets.css}">
<script src="${base}/${assets.js}" defer></script>
${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">` : ''}
</head>
<body data-base="${base}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="header-inner">
<a class="brand" href="https://corridora.ai" aria-label="Corridora home"><img src="${base}/assets/wordmark.svg" alt="Corridora" width="356" height="64"></a>
<nav class="header-nav" aria-label="Main navigation"><a href="${base}/"${home ? ' aria-current="page"' : ''}>Docs</a><a href="https://corridora.ai/cbt">CBT</a><a href="https://freebin.org">Freebin</a><a href="https://corridora.ai">Corridora</a><a href="https://github.com/corridora/public-docs">GitHub ${arrow}</a></nav>
<button class="search-trigger" type="button" data-search-open hidden><span aria-hidden="true">⌕</span> Search docs <kbd>/</kbd></button>
</div></header>
${home ? `<main id="main" class="home-main">${body}</main>` : `<div class="docs-layout">
<aside class="sidebar"><details class="sidebar-menu" open><summary>Documentation menu</summary><div class="sidebar-content"><a class="back-link" href="${base}/">← All documentation</a><p class="nav-label">Products</p><nav class="product-nav" aria-label="Products">${productLinks}</nav>${sidebar}</div></details></aside>
<main id="main" class="doc-main">${breadcrumbs}${statusNote(info)}${mobileToc}<article class="prose">${body}</article>${pagination}</main>${toc}
</div>`}
<footer class="site-footer"><div class="footer-inner"><div><a class="brand" href="https://corridora.ai" aria-label="Corridora home"><img src="${base}/assets/wordmark.svg" alt="Corridora" width="356" height="64"></a><p>Full Stack Open Telemetry</p></div><nav aria-label="Footer"><a href="https://corridora.ai">Corridora ${arrow}</a><a href="https://github.com/corridora/public-docs">Source ${arrow}</a><a href="${base}/LICENSE.txt">License</a></nav></div></footer>
<dialog class="search-dialog" aria-labelledby="search-title"><div class="search-heading"><h2 id="search-title">Search documentation</h2><button type="button" data-search-close aria-label="Close search">Close <kbd>Esc</kbd></button></div><label class="sr-only" for="docs-search">Search all product guides</label><input id="docs-search" type="search" placeholder="Search guides, APIs, and integrations…" autocomplete="off"><p class="search-status" role="status">Search across all four products.</p><ul class="search-results"></ul></dialog>
</body>
</html>
`;
}

export function renderLanding(catalogs, { base, origin, assets }) {
  const cards = productOrder.map((product) => {
    const info = productInfo[product];
    const count = [...catalogs.find((content) => content.product === product).docs.keys()].filter((path) => path.endsWith('.md') && !path.endsWith('/SKILL.md')).length;
    return `<a class="product-card" href="${base}/docs/${product}/"><div class="card-top"><span class="product-icon product-icon-${product}" aria-hidden="true">${info.favicon ? `<img src="${base}/assets/${info.favicon}" alt="" width="38" height="38">` : info.icon}</span><span class="card-label">${info.label}</span>${arrow}</div><h3>${info.name}</h3>${statusNote(info)}<p>${info.description}</p><span class="card-bottom">Explore documentation <span class="guide-count">${count} ${count === 1 ? 'guide' : 'guides'}</span></span></a>`;
  }).join('');
  return pageShell({ title: 'Corridora Documentation', base, assets, canonical: origin ? `${origin}${base}/` : '', home: true,
    description: 'Guides, integration examples, and API reference for Corridora, Cross Browser Test, Freebin, and the Corridora Design System.',
    body: `<section class="hero"><div class="hero-inner"><p class="eyebrow"><span></span> Corridora documentation</p><h1>From your first signal<br>to the <span>full picture.</span></h1><p class="hero-description">Guides, examples, and reference for connecting your stack,<br class="desktop-break"> understanding performance, and debugging what matters.</p><div class="hero-actions"><a class="button button-signal" href="${base}/docs/corridora/start/quick-start/">Get started <span aria-hidden="true">→</span></a></div><div class="hero-art" aria-hidden="true"><img src="${base}/assets/favicon.svg" alt="" width="330" height="300"></div></div></section>
<section class="home-section" id="products"><div class="section-heading"><div><p class="eyebrow">Pick your product</p><h2>One stack. Four ways in.</h2></div></div><div class="product-grid">${cards}</div></section>
<section class="resource-section"><div class="resource-strip home-section"><div><p class="eyebrow">Built in the open</p><h2>Good docs get better together.</h2><p>Browse the source, suggest a correction, or follow product updates.</p></div><div class="resource-links"><a href="https://github.com/corridora/public-docs">View on GitHub ${arrow}</a><a href="https://corridora.ai/blog">Read the Corridora blog ${arrow}</a></div></div></section>` });
}

function navigationTree(content, base) {
  function visit(items, ancestors = []) {
    return items.map(item => {
      const config = typeof item === 'string' ? { path: item } : item;
      const node = {
        label: config.label || pageTitle(content.docs.get(config.path).toString('utf8'), config.path),
        route: config.path ? productUrl(base, content.product, sourceSlug(config.path)) : '',
        ancestors,
      };
      node.items = config.items ? visit(config.items, [...ancestors, node]) : [];
      return node;
    });
  }
  return visit(content.nav.items);
}

function navigationPages(tree) {
  return tree.flatMap(node => [...(node.route ? [node] : []), ...navigationPages(node.items)]);
}

function guideNavigation(content, tree, current) {
  const info = productInfo[content.product];
  const link = (node, label = node.label) => `<a href="${node.route}"${current.route === node.route ? ' aria-current="page"' : ''}>${escapeHtml(label)}</a>`;
  function render(nodes) {
    return nodes.map(node => {
      if (!node.items.length) return `<li>${link(node)}</li>`;
      const active = node === current || current.ancestors.includes(node);
      return `<li><details${active ? ' open class="active-section"' : ''}><summary>${escapeHtml(node.label)}</summary><ul>${node.route ? `<li>${link(node, 'Overview')}</li>` : ''}${render(node.items)}</ul></details></li>`;
    }).join('');
  }
  return `<div class="nav-section"><p class="nav-label">${escapeHtml(info.name)}</p><nav class="guide-nav" aria-label="${escapeHtml(info.name)} guides"><ul>${render(tree)}</ul><a href="https://corridora.ai/blog?tag=${encodeURIComponent(content.product)}">Blog &amp; updates</a></nav></div>`;
}

function breadcrumbs(content, base, current) {
  const home = productUrl(base, content.product);
  const parts = [
    { label: 'Docs', route: `${base}/` },
    { label: productInfo[content.product].name, route: current.route === home ? '' : home },
    ...(current.route === home ? [] : [...current.ancestors, current].filter(node => node.route !== home)),
  ];
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${parts.map((node, index) => `<li>${index === parts.length - 1 ? `<span aria-current="page">${escapeHtml(node.label)}</span>` : node.route ? `<a href="${node.route}">${escapeHtml(node.label)}</a>` : `<span>${escapeHtml(node.label)}</span>`}</li>`).join('')}</ol></nav>`;
}

function pagination(pages, current) {
  const index = pages.indexOf(current);
  const previous = pages[index - 1];
  const next = pages[index + 1];
  if (!previous && !next) return '';
  const link = (node, direction, label) => node ? `<a class="page-${direction}" rel="${direction}" href="${node.route}"><span>${label}</span><strong>${escapeHtml(node.label)}</strong></a>` : '';
  return `<nav class="pagination" aria-label="Guide pages">${link(previous, 'prev', '← Previous')}${link(next, 'next', 'Next →')}</nav>`;
}

function tableOfContents(html, mobile = false) {
  const headings = [...html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)];
  if (!headings.length) return '';
  const links = headings.map(([, depth, id, label]) => `<a class="toc-depth-${depth}" href="#${id}">${sanitizeHtml(label, { allowedTags: [], allowedAttributes: {} })}</a>`).join('');
  return mobile ? `<details class="mobile-toc"><summary>On this page</summary><nav aria-label="On this page">${links}</nav></details>` : `<aside class="page-toc"><nav aria-label="On this page"><p class="nav-label">On this page</p>${links}</nav></aside>`;
}

const xmlText = (text) => escapeHtml(text);
const urlset = (routes, origin) => `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((route) => `<url><loc>${xmlText(origin + route)}</loc></url>`).join('')}</urlset>\n`;

export function renderProduct(content, { base, origin, assets }) {
  const { product, nav, docs } = content;
  const files = new Map();
  const docsHome = productUrl(base, product);
  const search = [];
  const sitemap = [docsHome];
  const tree = navigationTree(content, base);
  const pages = navigationPages(tree);
  const writePage = (path, route, title, body) => {
    const current = pages.find(node => node.route === route);
    files.set(path, pageShell({ title, body, base, assets, canonical: origin ? origin + route : '', product,
      sidebar: guideNavigation(content, tree, current), toc: tableOfContents(body), mobileToc: tableOfContents(body, true),
      breadcrumbs: breadcrumbs(content, base, current), pagination: pagination(pages, current) }));
  };
  const doctype = (path) => `${sourceSlug(path) ? `${sourceSlug(path)}/` : ''}index.html`;
  for (const [path, data] of docs) {
    files.set(`docs-files/${product}/${path}`, data);
    if (!path.endsWith('.md') || path.endsWith('/SKILL.md')) continue;
    const source = data.toString('utf8');
    const title = pageTitle(source, nav.title);
    const route = productUrl(base, product, sourceSlug(path));
    const html = renderMarkdown(source, { content, path, base, origin });
    const download = `${base}/docs-files/${product}/${encodePath(path)}`;
    writePage(`docs/${product}/${doctype(path)}`, route, title,
      `<div class="article-meta"><span>${escapeHtml(productInfo[product].label)} / Guide</span><a href="${download}" download>Read as Markdown ${arrow}</a></div>${html}<div class="article-footer"><span>Help improve this guide.</span><a href="https://github.com/corridora/public-docs/blob/main/docs/${product}/${encodePath(path)}">View source ${arrow}</a></div>`);
    search.push({ title, url: route, text: sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }) });
    if (route !== docsHome) sitemap.push(route);
  }
  files.set(`docs/${product}/search.json`, `${JSON.stringify(search)}\n`);
  files.set(`docs/${product}/sitemap.xml`, urlset(sitemap, origin));
  return files;
}
