// The filter panel: search, store, category, minimum discount, verdict and sort, each option with the count it
// would show; plus the strip of active filters above the results.

import { CATEGORIES } from '../data/deals.js';
import { STORES } from '../data/stores.js';
import { esc } from './cards.js';
import { applyFilters, MIN_STEPS, SORTS } from './filters.js';
import { VERDICT_ORDER, VERDICTS } from './verdict.js';

const count = (deals, s, skip, key, value) => applyFilters(deals, s, skip).filter((d) => d[key] === value).length;

function chip(group, value, label, n, on) {
  return `<button type="button" class="chip${on ? ' on' : ''}" data-group="${group}" data-value="${value}" aria-pressed="${on}"${n ? '' : ' disabled'}>${esc(label)}<em>${n}</em></button>`;
}

export function filterPanel(deals, s) {
  const stores = Object.entries(STORES).map(([k, v]) => chip('store', k, v.name, count(deals, s, 'store', 'store', k), s.stores.includes(k))).join('');
  const cats = Object.entries(CATEGORIES).map(([k, v]) => chip('cat', k, v, count(deals, s, 'cat', 'cat', k), s.cats.includes(k))).join('');
  const verdicts = VERDICT_ORDER.map((k) => chip('v', k, VERDICTS[k].label, count(deals, s, 'v', 'verdict', k), s.verdicts.includes(k))).join('');
  const mins = MIN_STEPS.map((m) => {
    const n = applyFilters(deals, s, 'min').filter((d) => d.pct >= m).length;
    return `<button type="button" class="step${s.min === m ? ' on' : ''}" data-group="min" data-value="${m}" aria-pressed="${s.min === m}">${m ? `${m}%+` : 'Any'}<em>${n}</em></button>`;
  }).join('');
  const multiN = applyFilters(deals, s, 'multi').filter((d) => d.peers.length).length;
  const multi = chip('multi', '1', 'Priced at 2+ stores', multiN, s.multi);
  return `<fieldset><legend>Is it really a deal?</legend><div class="chips">${verdicts}</div></fieldset>
<fieldset><legend>Store</legend><div class="chips">${stores}${multi}</div></fieldset>
<fieldset><legend>Minimum discount</legend><div class="steps">${mins}</div></fieldset>
<fieldset><legend>Category</legend><div class="chips">${cats}</div></fieldset>`;
}

// Search and sort sit outside the re-rendered facets so typing never loses focus.
export function searchBar(s, total) {
  const sorts = Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${s.sort === k ? ' selected' : ''}>${esc(v.label)}</option>`).join('');
  return `<label class="search"><span class="sr">Search deals</span><input id="q" type="search" value="${esc(s.q)}" placeholder="Search ${total} deals: AirPods, OLED TV, air fryer…" autocomplete="off"></label>
<label class="sort"><span>Sort</span><select id="sort">${sorts}</select></label>`;
}

export function activeStrip(s, shown, total, folded = 0) {
  const tags = [];
  if (s.q) tags.push(['q', '', `“${s.q}”`]);
  for (const k of s.stores) tags.push(['store', k, STORES[k].name]);
  for (const k of s.cats) tags.push(['cat', k, CATEGORIES[k]]);
  for (const k of s.verdicts) tags.push(['v', k, VERDICTS[k].label]);
  if (s.min) tags.push(['min', '0', `${s.min}%+ off`]);
  if (s.multi) tags.push(['multi', '1', 'Priced at 2+ stores']);
  const pills = tags.map(([g, v, l]) => `<button type="button" class="pill" data-group="${g}" data-value="${v}" data-clear="1">${esc(l)} ×</button>`).join('');
  const fold = folded ? ` (+${folded} same-product listings folded into their cards)` : '';
  return `<p class="showing"><b>${shown}</b> of ${total} deals${fold}, sorted by ${esc(SORTS[s.sort].label.toLowerCase())}</p>${pills}${tags.length ? '<button type="button" class="pill reset" data-reset="1">Clear all</button>' : ''}`;
}
