// "Same product, different stores": the products we priced at two or more stores, each with every store's price,
// the cheapest marked and what choosing it saves over the dearest.

import { esc } from './cards.js';
import { money } from './verdict.js';

export function storeGroups(deals) {
  const groups = new Map();
  for (const d of deals) if (d.group) groups.set(d.group, [...(groups.get(d.group) || []), d]);
  return [...groups.values()]
    .filter((g) => g.length > 1)
    .map((g) => g.sort((a, b) => a.sale - b.sale))
    .sort((a, b) => (b[b.length - 1].sale - b[0].sale) - (a[a.length - 1].sale - a[0].sale));
}

function tile(g) {
  const low = g[0];
  const spread = g[g.length - 1].sale - low.sale;
  const rows = g.map((d) => `<li${d === low && spread >= 1 ? ' class="win"' : ''}><span>${esc(d.storeName)}</span><b>${money(d.sale)}</b></li>`).join('');
  const verdictLine = spread >= 1 ? `${esc(low.storeName)} saves ${money(spread)}` : 'Same price everywhere checked';
  return `<a class="cmp" href="#/deal/${low.id}"><strong>${esc(low.product)}</strong><ul>${rows}</ul><em>${verdictLine}</em></a>`;
}

export function compareStrip(deals, limit = 4) {
  const groups = storeGroups(deals);
  if (!groups.length) return '';
  return `<section class="strip"><h2>Same product, different stores <small>${groups.length} products priced at 2–3 stores</small><a href="#/?multi=1">See all →</a></h2><div class="cmps">${groups.slice(0, limit).map(tile).join('')}</div></section>`;
}
