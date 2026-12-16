/* The public query/anchor boundary is shared by the page and behavior tests. */
const normalize = value => String(value).normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('de').replaceAll('ß', 'ss').trim();

export function findConcepts(catalog, {query = '', category = ''} = {}) {
  const normalized = normalize(query);
  const phrase = normalized.replace(/[,/]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = phrase.split(' ').filter(Boolean);
  const sourceRow = catalog.reconciliation?.find(row => normalize(row.inputTerm) === normalized);
  const matches = [];
  for (const concept of catalog.concepts) {
    if (category && concept.category !== category) continue;
    if (sourceRow?.conceptIds.includes(concept.id)) {
      matches.push({concept, rank: -1});
      continue;
    }
    if (!phrase) {
      matches.push({concept, rank: 0});
      continue;
    }
    const names = [concept.de.term, concept.en.term].map(normalize);
    const aliases = [...concept.aliases.de, ...concept.aliases.en,
      ...concept.deprecatedTerms.map(term => term.term),
      ...(concept.symbols || concept.codeMappings.map(mapping => mapping.symbol))].map(normalize);
    const reviewed = (catalog.namingReview?.rows || [])
      .filter(row => row.concept === concept.id)
      .flatMap(row => [row.target.de, row.target.en, ...(row.searchTerms || []), ...row.sources.map(source => source.symbol)]).map(normalize);
    const labels = [...names, ...aliases, ...reviewed].join(' ');
    const mentions = normalize([concept.de.definition, concept.de.example,
      concept.en.definition, concept.en.example].join(' '));
    if (!words.every(word => labels.includes(word) || mentions.includes(word))) continue;
    let rank = 3;
    if (names.includes(phrase)) rank = 0;
    else if (aliases.includes(phrase) || reviewed.includes(phrase)) rank = 1;
    else if (words.every(word => labels.includes(word))) rank = 2;
    matches.push({concept, rank});
  }
  return matches.sort((a, b) => a.rank - b.rank).map(match => match.concept);
}

export function resolveConcept(catalog, hash) {
  let id = '';
  try { id = decodeURIComponent(String(hash).replace(/^#/, '')); } catch { /* Invalid external anchors use the stable default. */ }
  return catalog.concepts.find(concept => concept.id === id)
    || catalog.concepts.find(concept => concept.id === 'provider')
    || catalog.concepts[0];
}

function initNamingReview(document, window) {
  const review = document.getElementById('naming-review');
  if (!review) return;
  const query = document.getElementById('naming-search');
  const status = document.getElementById('naming-status');
  const count = document.getElementById('naming-count');
  const rows = [...review.querySelectorAll('[data-decision]')];
  function filter() {
    const words = normalize(query.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const row of rows) {
      // Include both translations even when one is visually hidden.
      const text = normalize(row.textContent + ' ' + row.dataset.terms);
      row.hidden = (status.value !== '' && row.dataset.decision !== status.value)
        || !words.every(word => text.includes(word));
      if (!row.hidden) shown++;
    }
    const en = document.documentElement.dataset.lang === 'en';
    count.textContent = en ? `${shown} of ${rows.length} findings` : `${shown} von ${rows.length} Befunden`;
  }
  query.addEventListener('input', filter);
  status.addEventListener('change', filter);
  document.addEventListener('oriso:languagechange', filter);
  document.getElementById('naming-reset').addEventListener('click', () => {
    query.value = '';
    status.value = '';
    filter();
    query.focus();
  });
  function followLink() {
    const hash = window.location.hash;
    if (hash === '#naming-review') review.open = true;
    const target = rows.find(row => '#' + row.id === hash);
    if (!target) return;
    if (target.hidden) {
      query.value = '';
      status.value = '';
      filter();
    }
    review.open = true;
    target.scrollIntoView({block: 'start'});
  }
  window.addEventListener('hashchange', followLink);
  followLink();
  filter();
}

export function initGlossary(document, window) {
  const dataElement = document.getElementById('glossary-data');
  if (!dataElement) return;
  const catalog = JSON.parse(dataElement.textContent);
  initNamingReview(document, window);
  const query = document.getElementById('glossary-query');
  const category = document.getElementById('glossary-category');
  const results = [...document.querySelectorAll('#glossary-results [data-concept-id]')];
  const articles = [...document.querySelectorAll('.glossary-concept')];
  const count = document.getElementById('glossary-count');
  const empty = document.getElementById('glossary-empty');
  let selected = resolveConcept(catalog, window.location.hash).id;

  const items = new Map(results.map(item => [item.dataset.conceptId, item]));

  function render(filterChanged = false) {
    const lang = document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'de';
    const found = new Set(findConcepts(catalog, {query: query.value, category: category.value}).map(concept => concept.id));
    if (filterChanged) {
      const first = found.values().next().value;
      if (first && (query.value || category.value) && (selected !== first || window.location.hash !== '#' + first)) {
        selected = first;
        window.history.replaceState(null, '', '#' + selected);
      }
      // Keep reading and keyboard order identical to the visible ranking.
      const list = document.getElementById('glossary-results');
      list.replaceChildren(...[...found].map(id => items.get(id)));
      list.scrollTop = 0;
    }
    results.forEach(item => {
      item.hidden = !found.has(item.dataset.conceptId);
      const link = item.querySelector('a');
      if (item.dataset.conceptId === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    articles.forEach(article => { article.hidden = article.id !== selected || !found.size; });
    empty.hidden = found.size > 0;
    count.textContent = lang === 'de' ? `${found.size} von ${catalog.concepts.length} Begriffen` : `${found.size} of ${catalog.concepts.length} concepts`;
  }

  function select(hash, focus = false) {
    selected = resolveConcept(catalog, hash).id;
    const clearFilters = items.get(selected).hidden;
    if (clearFilters) {
      query.value = '';
      category.value = '';
    }
    render(clearFilters);
    if (focus) document.getElementById(selected).focus({preventScroll: false});
  }

  query.addEventListener('input', () => render(true));
  category.addEventListener('change', () => render(true));
  document.getElementById('glossary-reset').addEventListener('click', () => {
    query.value = '';
    category.value = '';
    render(true);
    query.focus();
  });
  document.addEventListener('oriso:languagechange', () => render());
  window.addEventListener('hashchange', () => {
    if (!window.location.hash.startsWith('#naming-')) select(window.location.hash);
  });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
    if (link.getAttribute('href') === '#glossary-detail') {
      event.preventDefault();
      document.getElementById(selected).focus({preventScroll: false});
      return;
    }
    if (!catalog.concepts.some(concept => link.getAttribute('href') === `#${concept.id}`)) return;
    event.preventDefault();
    const hash = link.getAttribute('href');
    window.history.pushState(null, '', hash);
    select(hash, true);
  });
  render();
  document.documentElement.classList.add('glossary-enhanced');
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => initGlossary(document, window));
  else initGlossary(document, window);
}
