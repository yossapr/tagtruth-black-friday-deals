// Turns the raw rows of data/deals.js into the listings the site shows: a stable id, the store link, where and when
// the price was read, the shopper's condition text, the same product at other stores, and the verdict.

import { CATEGORIES, DEALS } from '../data/deals.js';
import { CHECK_DAY, CONDITIONS, SOURCES, STORES } from '../data/stores.js';
import { judgeDeal } from './verdict.js';

function idFor(row) {
  const tail = row.key.split('/').filter((part) => part && part !== '-').pop();
  return `${STORES[row.store].short.toLowerCase()}-${tail.toLowerCase()}`;
}

function provenance(row) {
  if (row.src) {
    const s = SOURCES[row.src];
    return { readAt: s.name, readUrl: s.url, readNote: s.note };
  }
  const store = STORES[row.store];
  return { readAt: `${store.name} page`, readUrl: store.link(row.key), readNote: store.method };
}

function conditionFor(row) {
  if (row.refurb) return CONDITIONS.restored;
  if (row.seller) return CONDITIONS.marketplace;
  if (row.src) return CONDITIONS.source;
  if (row.badge && CONDITIONS[row.badge]) return CONDITIONS[row.badge];
  return row.usualKind === 'estimated' ? CONDITIONS.estimated : '';
}

export function buildCatalog() {
  const base = DEALS.map((row) => ({
    ...row,
    id: idFor(row),
    storeName: STORES[row.store].name,
    catName: CATEGORIES[row.cat],
    url: STORES[row.store].link(row.key),
    checkedIso: `${CHECK_DAY}T${row.at}:00Z`,
    condition: conditionFor(row),
    ...provenance(row),
  }));
  const groups = new Map();
  for (const d of base) if (d.group) groups.set(d.group, [...(groups.get(d.group) || []), d]);
  const judged = base.map((d) => ({ ...d, ...judgeDeal(d, d.group ? groups.get(d.group) : []) }));
  return judged.map((d) => {
    d.peers = d.group ? judged.filter((p) => p.group === d.group && p !== d) : [];
    return d;
  });
}

export function countBy(list, key) {
  const counts = {};
  for (const d of list) counts[d[key]] = (counts[d[key]] || 0) + 1;
  return counts;
}

export function checkWindow(list) {
  const times = list.map((d) => d.at).sort();
  return { day: CHECK_DAY, from: times[0], to: times[times.length - 1] };
}
