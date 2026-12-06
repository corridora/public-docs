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

function resolveLink(href, { content, kind, path, base }) {
  if (href.startsWith('#')) return href;
  if (/^\/\/|[\\\u0000-\u001f]/u.test(href)) throw new Error(`Unsafe link in ${content.product}/${path}`);
  if (/^[a-z][\da-z+.-]*:/i.test(href)) {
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

export function pageShell({ title, body, base, canonical = '', nav = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${base}/site.css">
${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">` : ''}
</head>
<body>
<header><a href="${base}/">Corridora public documentation</a>${nav}</header>
<main>${body}</main>
<footer>Documentation and release notes for Corridora products. <a href="${base}/LICENSE.txt">License</a></footer>
</body>
</html>
`;
}

const xmlText = (text) => escapeHtml(text);
const urlset = (routes, origin) => `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((route) => `<url><loc>${xmlText(origin + route)}</loc></url>`).join('')}</urlset>\n`;

export function renderProduct(content, { base, origin }) {
  const { product, nav, docs, blog, posts } = content;
  const files = new Map();
  const docsHome = productUrl(base, 'docs', product);
  const blogHome = productUrl(base, 'blog', product);
  const navigation = `<nav aria-label="${escapeHtml(nav.title)}"><a href="${docsHome}">Docs</a> <a href="${blogHome}">Blog</a></nav>`;
  const search = [];
  const sitemap = [docsHome, blogHome];
  const writePage = (path, route, title, body) => {
    files.set(path, pageShell({ title, body, base, canonical: origin ? origin + route : '', nav: navigation }));
  };
  const doctype = (path) => `${sourceSlug(path) ? `${sourceSlug(path)}/` : ''}index.html`;
  for (const [path, data] of docs) {
    files.set(`docs-files/${product}/${path}`, data);
    if (!path.endsWith('.md') || path.endsWith('/SKILL.md')) continue;
    const source = data.toString('utf8');
    const title = pageTitle(source, nav.title);
    const route = productUrl(base, 'docs', product, sourceSlug(path));
    const html = renderMarkdown(source, { content, kind: 'docs', path, base });
    const download = `${base}/docs-files/${product}/${encodePath(path)}`;
    writePage(`docs/${product}/${doctype(path)}`, route, title,
      `${html}<p><a href="${download}" download>Download this guide</a></p>`);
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
    const html = renderMarkdown(blog.get(post.path).toString('utf8'), { content, kind: 'blog', path: post.path, base });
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
