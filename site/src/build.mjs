import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createOutput, exportProduct, products, readProduct } from './content.mjs';
import { renderLanding, renderProduct } from './render.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const command = process.argv[2];
const git = (args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();

function siteConfig() {
  const base = process.env.PUBLIC_DOCS_BASE_PATH ?? '';
  if (base && !/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/.test(base)) {
    throw new Error('PUBLIC_DOCS_BASE_PATH must be empty or a path such as /public-docs');
  }
  const origin = process.env.PUBLIC_DOCS_ORIGIN ?? '';
  if (origin) {
    const canonical = new URL(origin);
    if (canonical.protocol !== 'https:' || origin !== canonical.origin) {
      throw new Error('PUBLIC_DOCS_ORIGIN must be an HTTPS origin without a path');
    }
  }
  return { base, origin };
}

async function renderSite(config) {
  const files = new Map();
  const catalogs = [];
  for (const product of products) {
    const content = await readProduct(root, product);
    for (const [path, value] of renderProduct(content, config)) files.set(path, value);
    catalogs.push(content);
  }
  files.set('index.html', renderLanding(catalogs, config));
  files.set('site.css', await readFile(joined('site/src/site.css')));
  files.set('site.js', await readFile(joined('site/src/site.js')));
  async function assets(directory = '') {
    for (const entry of await readdir(joined(`site/assets/${directory}`), { withFileTypes: true })) {
      const path = directory ? `${directory}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await assets(path);
      else files.set(`assets/${path}`, await readFile(joined(`site/assets/${path}`)));
    }
  }
  await assets();
  files.set('LICENSE.txt', await readFile(joined('LICENSE')));
  files.set('.nojekyll', '');
  return files;
}

const joined = (path) => resolve(root, path);
if (command === 'export') {
  const [product, output] = process.argv.slice(3);
  if (!products.includes(product) || !output) throw new Error('Usage: npm run export -- <product> <new-output-directory>');
  if (git(['status', '--short', '--untracked-files=all', '--', 'LICENSE', `docs/${product}`, `blog/${product}`])) {
    throw new Error('Commit the selected product sources before creating a revision-pinned export');
  }
  const content = await readProduct(root, product);
  renderProduct(content, siteConfig());
  const license = await readFile(joined('LICENSE'));
  await exportProduct(content, git(['rev-parse', 'HEAD']), resolve(output), license);
  console.log(`Exported ${product} to ${resolve(output)}`);
} else if (command === 'check' || command === 'build') {
  const files = await renderSite(siteConfig());
  if (command === 'build') {
    const output = resolve(process.argv[3] ?? joined('dist'));
    await createOutput(output, files);
    console.log(`Built ${files.size} files in ${output}`);
  } else {
    console.log(`Validated ${products.length} product catalogs and ${files.size} rendered files`);
  }
} else {
  throw new Error('Use npm run check, npm run build, or npm run export');
}
