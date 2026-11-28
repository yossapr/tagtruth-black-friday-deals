// Search, filters and sort, kept in the URL hash so any view (a store, a category, a minimum discount) is a link.
//   #/?q=airpods&store=bestbuy&cat=audio&min=30&v=low,strong&sort=score     the list
//   #/deal/<id>                                                               one deal and its evidence

export const SORTS = {
  score: { label: 'Best deal first', fn: (a, b) => b.score - a.score || b.pct - a.pct },
  pct: { label: 'Biggest % off', fn: (a, b) => b.pct - a.pct || b.score - a.score },
  save: { label: 'Most $ saved', fn: (a, b) => b.save - a.save },
  low: { label: 'Lowest price', fn: (a, b) => a.sale - b.sale },
  high: { label: 'Highest price', fn: (a, b) => b.sale - a.sale },
};

export const MIN_STEPS = [0, 20, 30, 40, 50];

const list = (v) => (v ? v.split(',').filter(Boolean) : []);

export function readState(hash) {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const deal = path.match(/^\/deal\/([\w-]+)/);
  const p = new URLSearchParams(query);
  return {
    deal: deal ? deal[1] : null,
    q: p.get('q') || '',
    stores: list(p.get('store')),
    cats: list(p.get('cat')),
    verdicts: list(p.get('v')),
    min: Number(p.get('min')) || 0,
    multi: p.get('multi') === '1',
    sort: SORTS[p.get('sort')] ? p.get('sort') : 'score',
  };
}

export function writeState(s) {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.stores.length) p.set('store', s.stores.join(','));
  if (s.cats.length) p.set('cat', s.cats.join(','));
  if (s.verdicts.length) p.set('v', s.verdicts.join(','));
  if (s.min) p.set('min', String(s.min));
  if (s.multi) p.set('multi', '1');
  if (s.sort !== 'score') p.set('sort', s.sort);
  const q = p.toString();
  return `#/${q ? `?${q}` : ''}`;
}

const words = (text) => text.toLowerCase().split(/\s+/).filter(Boolean);

function matchesSearch(deal, terms) {
  if (!terms.length) return true;
  const hay = `${deal.product} ${deal.brand} ${deal.storeName} ${deal.catName}`.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

// Applies every filter but the one named in `skip`, so a facet can count what choosing it would show.
export function applyFilters(deals, s, skip = '') {
  const terms = words(s.q);
  return deals.filter(
    (d) =>
      matchesSearch(d, terms) &&
      (skip === 'store' || !s.stores.length || s.stores.includes(d.store)) &&
      (skip === 'cat' || !s.cats.length || s.cats.includes(d.cat)) &&
      (skip === 'v' || !s.verdicts.length || s.verdicts.includes(d.verdict)) &&
      (skip === 'min' || d.pct >= s.min) &&
      (skip === 'multi' || !s.multi || d.peers.length > 0),
  );
}

export function sortDeals(deals, sort) {
  return [...deals].sort(SORTS[sort].fn);
}

// Keeps the first listing of each product group in an already sorted list, so the same product at several stores
// shows as one card (its card lists the other stores). Returns the kept list and how many were folded in.
export function foldSameProduct(sorted) {
  const seen = new Set();
  const kept = sorted.filter((d) => {
    if (!d.group) return true;
    if (seen.has(d.group)) return false;
    seen.add(d.group);
    return true;
  });
  return { kept, folded: sorted.length - kept.length };
}

export function toggle(values, value) {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}

export function activeCount(s) {
  return (s.q ? 1 : 0) + s.stores.length + s.cats.length + s.verdicts.length + (s.min ? 1 : 0) + (s.multi ? 1 : 0);
}
