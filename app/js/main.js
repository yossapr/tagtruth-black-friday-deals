// Boots the deal finder: builds the catalog once, then renders the list or one deal from the URL hash and wires
// the search box, sort and filter buttons. window.__shotReady turns true once a view is on screen.

import { buildCatalog, checkWindow, countBy } from './catalog.js';
import { resultsList } from './cards.js';
import { compareStrip } from './compare.js';
import { dealPage, missingPage } from './detail.js';
import { activeCount, applyFilters, foldSameProduct, readState, sortDeals, toggle, writeState } from './filters.js';
import { activeStrip, filterPanel, searchBar } from './panel.js';
import { VERDICT_ORDER, VERDICTS } from './verdict.js';

const deals = buildCatalog();
const $ = (id) => document.getElementById(id);
let state = readState(location.hash);

function summary() {
  const w = checkWindow(deals);
  const stores = Object.keys(countBy(deals, 'store')).length;
  const byVerdict = countBy(deals, 'verdict');
  const compared = new Set(deals.filter((d) => d.peers.length).map((d) => d.group)).size;
  const tiles = [
    [deals.length, 'deals checked'],
    [stores, 'stores'],
    [compared, 'compared across stores'],
    [`${w.from}–${w.to}`, `UTC, Nov 28 checks`],
  ];
  $('stats').innerHTML = tiles.map(([n, label]) => `<div><dt>${n}</dt><dd>${label}</dd></div>`).join('');
  $('legend').innerHTML = VERDICT_ORDER.map((v) => `<button type="button" class="legend-item v-${v}" data-group="v" data-value="${v}" title="${VERDICTS[v].blurb}"><b>${byVerdict[v] || 0}</b> ${VERDICTS[v].label}</button>`).join('');
}

function renderList() {
  const sorted = sortDeals(applyFilters(deals, state), state.sort);
  const { kept: shown, folded } = state.stores.length || state.multi ? { kept: sorted, folded: 0 } : foldSameProduct(sorted);
  $('facets').innerHTML = filterPanel(deals, state);
  $('strip').innerHTML = activeCount(state) ? '' : compareStrip(deals);
  $('active').innerHTML = activeStrip(state, shown.length, deals.length, folded);
  $('results').innerHTML = resultsList(shown);
  $('filters-count').textContent = activeCount(state) ? `(${activeCount(state)})` : '';
  for (const b of document.querySelectorAll('.legend-item')) b.classList.toggle('on', state.verdicts.includes(b.dataset.value));
}

function render() {
  window.__shotReady = false;
  state = readState(location.hash);
  const listView = !state.deal;
  document.body.classList.toggle('is-detail', !listView);
  if (listView) {
    document.title = 'TagTruth — Black Friday deals, checked';
    renderList();
  } else {
    const d = deals.find((x) => x.id === state.deal);
    document.title = d ? `${d.product} — TagTruth` : 'Not found — TagTruth';
    $('detail').innerHTML = d ? dealPage(d, deals) : missingPage();
    window.scrollTo(0, 0);
  }
  requestAnimationFrame(() => { window.__shotReady = true; });
}

function go(next, replace = false) {
  const hash = writeState(next);
  if (replace) {
    history.replaceState(null, '', hash);
    render();
  } else if (location.hash !== hash) location.hash = hash;
  else render();
}

function onClick(e) {
  const b = e.target.closest('[data-group], [data-reset]');
  if (!b) return;
  if (b.dataset.reset) return go({ ...readState(''), sort: state.sort });
  const { group, value } = b.dataset;
  const next = { ...state, deal: null };
  if (group === 'q') next.q = '';
  if (group === 'min') next.min = b.dataset.clear ? 0 : Number(value);
  if (group === 'store') next.stores = toggle(state.stores, value);
  if (group === 'cat') next.cats = toggle(state.cats, value);
  if (group === 'v') next.verdicts = toggle(state.verdicts, value);
  if (group === 'multi') next.multi = !state.multi;
  if (group === 'q') $('q').value = '';
  go(next);
}

function boot() {
  $('searchbar').innerHTML = searchBar(state, deals.length);
  if (matchMedia('(max-width: 760px)').matches) $('filters').open = false;
  summary();
  let timer = 0;
  $('q').addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => go({ ...state, q: e.target.value.trim() }, true), 120);
  });
  $('sort').addEventListener('change', (e) => go({ ...state, sort: e.target.value }));
  document.addEventListener('click', onClick);
  window.addEventListener('hashchange', () => {
    const s = readState(location.hash);
    $('q').value = s.q;
    $('sort').value = s.sort;
    render();
  });
  render();
}

boot();
