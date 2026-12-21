const dialog = document.querySelector('.search-dialog');
const input = document.querySelector('#docs-search');
const results = document.querySelector('.search-results');
const status = document.querySelector('.search-status');
const trigger = document.querySelector('[data-search-open]');
const base = document.body.dataset.base || '';
const products = { corridora: 'Corridora', cbt: 'Cross Browser Test', freebin: 'Freebin', 'design-system': 'Design System' };
let indexPromise;
let queryVersion = 0;

async function loadIndex() {
  if (!indexPromise) {
    indexPromise = Promise.all(Object.entries(products).map(async ([product, name]) => {
      const response = await fetch(`${base}/docs/${product}/search.json`);
      if (!response.ok) throw new Error('Search index unavailable');
      return (await response.json()).map((page) => ({ ...page, product: name }));
    })).then((indexes) => indexes.flat()).catch((error) => { indexPromise = undefined; throw error; });
  }
  return indexPromise;
}

async function search() {
  const version = ++queryVersion;
  const query = input.value.trim().toLowerCase();
  results.replaceChildren();
  if (!query) { status.textContent = 'Search across all four products.'; return; }
  status.textContent = 'Searching…';
  try {
    const pages = await loadIndex();
    if (version !== queryVersion) return;
    const terms = query.split(/\s+/);
    const matches = pages.map((page) => {
      const title = page.title.toLowerCase();
      const text = `${page.product} ${page.title} ${page.text}`.toLowerCase();
      return { page, score: terms.every((term) => text.includes(term)) ? 1 + terms.filter((term) => title.includes(term)).length * 5 + (title.includes(query) ? 10 : 0) : 0 };
    }).filter((match) => match.score).sort((a, b) => b.score - a.score);
    status.textContent = matches.length ? `${matches.length} matching guides${matches.length > 30 ? ' · showing the first 30' : ''}` : 'No matching guides. Try a product, integration, or API name.';
    for (const { page } of matches.slice(0, 30)) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = page.url;
      const product = document.createElement('small');
      product.textContent = page.product;
      const title = document.createElement('strong');
      title.textContent = page.title;
      const excerpt = document.createElement('p');
      const text = page.text.replace(/\s+/g, ' ').trim();
      const position = text.toLowerCase().indexOf(terms[0]);
      const start = Math.max(0, position - 45);
      excerpt.textContent = `${start ? '…' : ''}${text.slice(start, start + 150)}${text.length > start + 150 ? '…' : ''}`;
      link.append(product, title, excerpt);
      item.append(link);
      results.append(item);
    }
  } catch {
    if (version === queryVersion) status.textContent = 'Search could not load. Browse the product guides or try again.';
  }
}

function openSearch() { dialog.showModal(); input.focus(); }
if (dialog && typeof dialog.showModal === 'function') {
  trigger.hidden = false;
  trigger.addEventListener('click', openSearch);
  document.querySelector('[data-search-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog && (event.clientX < dialog.getBoundingClientRect().left || event.clientX > dialog.getBoundingClientRect().right || event.clientY < dialog.getBoundingClientRect().top || event.clientY > dialog.getBoundingClientRect().bottom)) dialog.close(); });
  input.addEventListener('input', search);
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest('input, textarea, select, [contenteditable]')) {
      event.preventDefault();
      if (!dialog.open) openSearch();
    }
  });
}
const menu = document.querySelector('.sidebar-menu');
if (menu) {
  const mobile = window.matchMedia('(max-width: 700px)');
  const syncMenu = () => { menu.open = !mobile.matches; };
  syncMenu();
  mobile.addEventListener('change', syncMenu);
}

// Keep both desktop and mobile contents aligned with the section being read.
const headings = [...document.querySelectorAll('.prose h2[id], .prose h3[id]')];
const contentsLinks = [...document.querySelectorAll('.page-toc a, .mobile-toc a')];
if (headings.length && contentsLinks.length) {
  let scheduled = false;
  function syncContents() {
    const current = headings.findLast(heading => heading.getBoundingClientRect().top <= 130) || headings[0];
    for (const link of contentsLinks) {
      if (decodeURIComponent(link.hash.slice(1)) === current.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    scheduled = false;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(syncContents);
    }
  }, { passive: true });
  syncContents();
}
