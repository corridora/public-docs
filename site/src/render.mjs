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
const productUrl = (base, kind, product, slug = '') => (
  `${base}/${kind}/${product}/${slug ? `${encodePath(slug)}/` : ''}`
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

function resolveLink(href, { content, kind, path, base, origin }) {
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
  const files = kind === 'docs' ? content.docs : content.blog;
  const found = files.has(target) ? target : posix.join(target, 'README.md');
  if (target.startsWith('..') || !files.has(found)) {
    throw new Error(`Missing link ${href} in ${content.product}/${path}`);
  }
  if (kind === 'docs' && found.endsWith('.md') && !found.endsWith('/SKILL.md')) {
    return productUrl(base, kind, content.product, sourceSlug(found)) + suffix;
  }
  if (kind === 'blog' && found.endsWith('.md')) {
    return productUrl(base, kind, content.product, found.slice(0, -3)) + suffix;
  }
  return `${base}/${kind}-files/${content.product}/${encodePath(found)}${suffix}`;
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

export function pageShell({ title, body, base, assets = { css: 'site.css', js: 'site.js' }, canonical = '', sidebar = '', toc = '', product = '', kind = 'docs', description = '', home = false }) {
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
<main id="main" class="doc-main"><div class="breadcrumbs"><a href="${base}/">Docs</a><span aria-hidden="true">/</span><a href="${base}/${kind}/${product}/">${escapeHtml(info?.name || title)}</a>${kind === 'blog' ? '<span aria-hidden="true">/</span><span>Blog</span>' : ''}</div>${statusNote(info)}<article class="prose">${body}</article></main>${toc}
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
<section class="resource-section"><div class="resource-strip home-section"><div><p class="eyebrow">Built in the open</p><h2>Good docs get better together.</h2><p>Browse the source, suggest a correction, or follow product updates.</p></div><div class="resource-links"><a href="https://github.com/corridora/public-docs">View on GitHub ${arrow}</a><a href="${base}/blog/corridora/">Read the Corridora blog ${arrow}</a></div></div></section>` });
}

function guideNavigation(content, base, current, kind) {
  const info = productInfo[content.product];
  const groups = new Map();
  const rootLinks = [];
  for (const [path, data] of content.docs) {
    if (!path.endsWith('.md') || path.endsWith('/SKILL.md')) continue;
    const slug = sourceSlug(path);
    const route = productUrl(base, 'docs', content.product, slug);
    const link = `<a href="${route}"${current === route ? ' aria-current="page"' : ''}>${escapeHtml(slug ? pageTitle(data.toString('utf8'), path) : 'Overview')}</a>`;
    if (!slug || !slug.includes('/')) rootLinks.push({ slug, link });
    else {
      const group = slug.split('/')[0];
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push({ route, link });
    }
  }
  const labels = { start: 'Get started', collect: 'Collect', ai: 'AI-assisted setup', integrations: 'Integrations', reference: 'Reference', troubleshoot: 'Troubleshooting', examples: 'Examples', public: 'Public routes', '3rd-party': 'Third-party notices' };
  const rootOrder = ['', 'quickstart', 'authentication', 'capture', 'configuration', 'replay', 'cli', 'mcp', 'api', 'architecture', 'run-configuration', 'limits', '3rd-party'];
  const groupOrder = Object.keys(labels);
  const rank = (order, key) => order.includes(key) ? order.indexOf(key) : order.length;
  rootLinks.sort((left, right) => rank(rootOrder, left.slug) - rank(rootOrder, right.slug));
  const orderedGroups = [...groups].sort(([left], [right]) => rank(groupOrder, left) - rank(groupOrder, right));
  return `<div class="nav-section"><p class="nav-label">${escapeHtml(info.name)}</p><nav class="guide-nav" aria-label="${escapeHtml(info.name)} guides">${rootLinks.map(({ link }) => link).join('')}${orderedGroups.map(([key, links]) => `<details${links.some((link) => link.route === current) ? ' open' : ''}><summary>${escapeHtml(labels[key] || key)}</summary><div>${links.map((link) => link.link).join('')}</div></details>`).join('')}<a href="${productUrl(base, 'blog', content.product)}"${kind === 'blog' ? ' aria-current="page"' : ''}>Blog &amp; updates</a></nav></div>`;
}

function tableOfContents(html) {
  const headings = [...html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)];
  if (!headings.length) return '';
  return `<aside class="page-toc"><nav aria-label="On this page"><p class="nav-label">On this page</p>${headings.map(([, depth, id, label]) => `<a class="toc-depth-${depth}" href="#${id}">${sanitizeHtml(label, { allowedTags: [], allowedAttributes: {} })}</a>`).join('')}</nav></aside>`;
}

const xmlText = (text) => escapeHtml(text);
const urlset = (routes, origin) => `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((route) => `<url><loc>${xmlText(origin + route)}</loc></url>`).join('')}</urlset>\n`;

export function renderProduct(content, { base, origin, assets }) {
  const { product, nav, docs, blog, posts } = content;
  const files = new Map();
  const docsHome = productUrl(base, 'docs', product);
  const blogHome = productUrl(base, 'blog', product);
  const search = [];
  const sitemap = [docsHome, blogHome];
  const writePage = (path, route, title, body) => {
    const kind = path.startsWith('blog/') ? 'blog' : 'docs';
    files.set(path, pageShell({ title, body, base, assets, canonical: origin ? origin + route : '', product, kind,
      sidebar: guideNavigation(content, base, route, kind), toc: tableOfContents(body) }));
  };
  const doctype = (path) => `${sourceSlug(path) ? `${sourceSlug(path)}/` : ''}index.html`;
  for (const [path, data] of docs) {
    files.set(`docs-files/${product}/${path}`, data);
    if (!path.endsWith('.md') || path.endsWith('/SKILL.md')) continue;
    const source = data.toString('utf8');
    const title = pageTitle(source, nav.title);
    const route = productUrl(base, 'docs', product, sourceSlug(path));
    const html = renderMarkdown(source, { content, kind: 'docs', path, base, origin });
    const download = `${base}/docs-files/${product}/${encodePath(path)}`;
    writePage(`docs/${product}/${doctype(path)}`, route, title,
      `<div class="article-meta"><span>${escapeHtml(productInfo[product].label)} / Guide</span><a href="${download}" download>Read as Markdown ${arrow}</a></div>${html}<div class="article-footer"><span>Help improve this guide.</span><a href="https://github.com/corridora/public-docs/blob/main/docs/${product}/${encodePath(path)}">View source ${arrow}</a></div>`);
    search.push({ title, url: route, text: sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }) });
    if (route !== docsHome) sitemap.push(route);
  }
  const newestPosts = [...posts].sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));
  const feed = [];
  const archive = [];
  for (const [path, value] of blog) {
    if (path.startsWith('assets/')) files.set(`blog-files/${product}/${path}`, value);
  }
  for (const post of newestPosts) {
    const route = productUrl(base, 'blog', product, post.slug);
    const html = renderMarkdown(blog.get(post.path).toString('utf8'), { content, kind: 'blog', path: post.path, base, origin });
    const published = escapeHtml(post.publishedAt.slice(0, 10));
    writePage(`blog/${product}/${post.slug}/index.html`, route, post.title,
      `<p><a href="${blogHome}">${escapeHtml(nav.title)} blog</a></p><h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.author)} · <time datetime="${post.publishedAt}">${published}</time></p>${html}`);
    archive.push(`<li><a href="${route}">${escapeHtml(post.title)}</a><p>${escapeHtml(post.summary)}</p></li>`);
    const link = xmlText(origin + route);
    feed.push(`<item><title>${xmlText(post.title)}</title><link>${link}</link><guid>${link}</guid><description>${xmlText(post.summary)}</description><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate></item>`);
    sitemap.push(route);
  }
  writePage(`blog/${product}/index.html`, blogHome, `${nav.title} blog`, `<h1>${escapeHtml(nav.title)} blog</h1>${archive.length ? `<ul>${archive.join('')}</ul>` : '<p>No published posts yet.</p>'}`);
  files.set(`docs/${product}/search.json`, `${JSON.stringify(search)}\n`);
  files.set(`docs/${product}/sitemap.xml`, urlset(sitemap, origin));
  files.set(`blog/${product}/feed.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<rss version="2.0"><channel><title>${xmlText(nav.title)} blog</title><link>${xmlText(origin + blogHome)}</link><description>Published ${xmlText(nav.title)} posts</description>${feed.join('')}</channel></rss>\n`);
  return files;
}
