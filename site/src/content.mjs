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

export function validateNavigation(nav, docs, product) {
  const pages = new Set([...docs.keys()].filter(path => path.endsWith('.md') && !path.endsWith('/SKILL.md')));
  const seen = new Set();
  function visit(items) {
    if (!Array.isArray(items) || !items.length) throw new Error(`Invalid navigation items for ${product}`);
    for (const item of items) {
      const node = typeof item === 'string' ? { path: item } : item;
      if (!node || typeof node !== 'object' || Array.isArray(node)) throw new Error(`Invalid navigation item for ${product}`);
      if (typeof item !== 'string') requiredText(node.label, `navigation label for ${product}`);
      if (node.path !== undefined) {
        if (!pages.has(node.path)) throw new Error(`Missing navigation page ${product}/${node.path}`);
        if (seen.has(node.path)) throw new Error(`Duplicate navigation page ${product}/${node.path}`);
        seen.add(node.path);
      }
      if (node.items !== undefined) visit(node.items);
      else if (node.path === undefined) throw new Error(`Navigation item needs a path or items for ${product}`);
    }
  }
  visit(nav.items);
  const missing = [...pages].filter(path => !seen.has(path));
  if (missing.length) throw new Error(`Pages missing from ${product} navigation: ${missing.join(', ')}`);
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
  const docs = await readTree(join(root, 'docs', product));
  const nav = json(docs, 'navigation.json');
  if (nav.product !== product || nav.home !== 'README.md' || !docs.has(nav.home)) {
    throw new Error(`Invalid navigation for ${product}`);
  }
  requiredText(nav.title, `title for ${product}`);
  validateNavigation(nav, docs, product);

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
  return { product, nav, docs };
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
  for (const [path, data] of content.docs) files.set(`docs/${path}`, data);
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
