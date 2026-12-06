import { createHash } from 'node:crypto';
import { lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, posix } from 'node:path';

export const products = ['corridora', 'cbt', 'design-system', 'freebin'];
const safeSegment = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
const approvedFile = /(?:\.(?:md|json|yaml|yml|py|sh|tf|ts|cjs|php|txt|lock|example|j2|svg|png|jpe?g|webp|avif|gif|ico|pdf)$|(?:^|\/)Dockerfile$)/i;
const maxAssetBytes = 10 * 1024 * 1024;

export const sourceSlug = (path) => path.replace(/(?:^|\/)README\.md$|\.md$/i, '');
export const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/');

function json(files, path) {
  const source = files.get(path);
  if (!source) throw new Error(`Missing ${path}`);
  return JSON.parse(source.toString('utf8'));
}

function requiredText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing ${label}`);
}

function validDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value))
    && new Date(value).toISOString() === value;
}

async function readTree(directory) {
  const files = new Map();
  async function visit(relative) {
    const entries = await readdir(join(directory, relative), { withFileTypes: true });
    for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
      if (!safeSegment.test(entry.name)) throw new Error(`Invalid content path ${entry.name}`);
      const path = posix.join(relative, entry.name);
      if (entry.isDirectory()) {
        await visit(path);
      } else if (entry.isFile() && approvedFile.test(path)) {
        const absolute = join(directory, path);
        if ((await lstat(absolute)).size > maxAssetBytes) throw new Error(`Content file is too large: ${path}`);
        files.set(path, await readFile(absolute));
      } else {
        throw new Error(`Unapproved content entry ${path}`);
      }
    }
  }
  if (!(await lstat(directory)).isDirectory()) throw new Error(`Invalid content root: ${directory}`);
  await visit('');
  return files;
}

export async function readProduct(root, product) {
  if (!products.includes(product)) throw new Error(`Unknown product: ${product}`);
  for (const section of ['docs', 'blog']) {
    if (!(await lstat(join(root, section))).isDirectory()) throw new Error(`Invalid content section: ${section}`);
  }
  const [docs, blog] = await Promise.all(['docs', 'blog'].map((section) => readTree(join(root, section, product))));
  const nav = json(docs, 'navigation.json');
  if (nav.product !== product || nav.home !== 'README.md' || !docs.has(nav.home)) {
    throw new Error(`Invalid navigation for ${product}`);
  }
  requiredText(nav.title, `title for ${product}`);

  const publication = json(blog, 'manifest.json');
  if (publication.product !== product || !Array.isArray(publication.posts)) {
    throw new Error(`Invalid blog manifest for ${product}`);
  }
  const slugs = new Set();
  const approvedPosts = new Set();
  for (const post of publication.posts) {
    for (const field of ['slug', 'title', 'summary', 'author', 'path']) requiredText(post[field], field);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || slugs.has(post.slug)
        || post.path !== `${post.slug}.md` || !blog.has(post.path)
        || post.author.includes('@') || !validDate(post.publishedAt)
        || Date.parse(post.publishedAt) > Date.now()
        || (post.updatedAt != null && (!validDate(post.updatedAt)
          || Date.parse(post.updatedAt) < Date.parse(post.publishedAt)
          || Date.parse(post.updatedAt) > Date.now()))) {
      throw new Error(`Invalid publication entry for ${product}/${post.slug}`);
    }
    slugs.add(post.slug);
    approvedPosts.add(post.path);
  }
  for (const path of blog.keys()) {
    if (path !== 'manifest.json' && !approvedPosts.has(path) && !path.startsWith('assets/')) {
      throw new Error(`Unapproved blog source ${product}/${path}`);
    }
    if (path.startsWith('assets/') && !/\.(?:svg|png|jpe?g|webp|avif|gif|ico)$/i.test(path)) {
      throw new Error(`Unapproved blog asset type ${product}/${path}`);
    }
  }
  const docsRoutes = new Set();
  for (const path of docs.keys()) {
    if (!path.endsWith('.md')) continue;
    const slug = sourceSlug(path);
    if (docsRoutes.has(slug)) throw new Error(`Duplicate documentation route ${product}/${slug}`);
    docsRoutes.add(slug);
  }
  if (docs.has('ai/downloads.json')) {
    const downloads = json(docs, 'ai/downloads.json');
    if (downloads.version !== 1 || !Array.isArray(downloads.files)
        || downloads.files.some((path) => !docs.has(path))) {
      throw new Error(`Invalid download list for ${product}`);
    }
  }
  return { product, nav, docs, blog, posts: publication.posts };
}

export async function createOutput(root, files) {
  await mkdir(root);
  for (const [path, data] of files) {
    const target = join(root, path);
    await mkdir(join(target, '..'), { recursive: true });
    await writeFile(target, data);
  }
}

export async function exportProduct(content, revision, output, license) {
  const files = new Map();
  for (const section of ['docs', 'blog']) {
    for (const [path, data] of content[section]) files.set(`${section}/${path}`, data);
  }
  if (files.has('docs/LICENSE.txt')) throw new Error('docs/LICENSE.txt is reserved for the Corridora license');
  files.set('docs/LICENSE.txt', license);
  const manifest = {
    schemaVersion: 1,
    product: content.product,
    revision,
    files: Array.from(files, ([path, data]) => ({
      path,
      sha256: createHash('sha256').update(data).digest('hex'),
    })).sort((left, right) => left.path.localeCompare(right.path)),
  };
  files.set('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  await createOutput(output, files);
}
