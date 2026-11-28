// The deal card and the results list: product, store, sale and usual price, discount, verdict, evidence, check time
// and the button out to the store.

import { money, VERDICTS } from './verdict.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const storeTag = (d) => `<span class="store store-${d.store}">${esc(d.storeName)}</span>`;

export const verdictChip = (v) => `<span class="verdict v-${v}">${esc(VERDICTS[v].label)}</span>`;

export function priceBlock(d) {
  return `<div class="price"><strong>${money(d.sale)}</strong><s>${money(d.usual)}</s><span class="off">−${d.pct}%</span><span class="saved">save ${money(d.save)}</span></div>`;
}

// A price meter: how much of the reference price you pay, with ticks for the same product at other stores and for
// a price a deals source called the low.
export function priceMeter(d) {
  const at = (x) => Math.max(2, Math.min(100, (x / d.usual) * 100)).toFixed(1);
  const ticks = d.peers.map((p) => `<i class="tick" style="left:${at(p.sale)}%" title="${esc(p.storeName)} ${money(p.sale)}"></i>`);
  if (d.claimPrice) ticks.push(`<i class="tick low" style="left:${at(d.claimPrice)}%" title="Reported low ${money(d.claimPrice)}"></i>`);
  const ref = d.usualKind === 'estimated' ? 'est. value' : 'regular';
  return `<div class="meter" aria-label="You pay ${100 - d.pct}% of the ${ref} price"><span class="bar"><b style="width:${at(d.sale)}%"></b>${ticks.join('')}</span><small>pay ${100 - d.pct}% of ${ref}${d.peers.length ? ` · ${d.peers.length + 1} stores` : ''}</small></div>`;
}

export function checkedLine(d) {
  return `<p class="checked"><span class="dot" aria-hidden="true"></span>Checked Nov 28, ${esc(d.at)} UTC · read on ${esc(d.readAt)}</p>`;
}

// The card's short form: the time always, the source only when the price did not come from the store's own page.
function checkedShort(d) {
  const via = d.src ? ` via ${esc(d.readAt)}` : ' on store page';
  return `<p class="checked" title="${esc(d.readNote)}"><span class="dot" aria-hidden="true"></span>Nov 28 ${esc(d.at)} UTC${via}</p>`;
}

function peersLine(d) {
  if (!d.peers.length) return '';
  const best = [d, ...d.peers].sort((a, b) => a.sale - b.sale)[0];
  const others = d.peers.map((p) => `${esc(p.storeName)} ${money(p.sale)}`).join(' · ');
  const close = (a, b) => Math.abs(a.sale - b.sale) <= Math.max(1, a.sale * 0.01);
  const allSame = d.peers.every((p) => close(d, p));
  const tag = allSame ? 'same price, within $1' : best === d ? '<b>lowest of the stores checked</b>' : close(d, best) ? 'within $1 of the lowest' : `cheaper at ${esc(best.storeName)}`;
  return `<p class="peers">Also: ${others} — ${tag}</p>`;
}

export function dealCard(d) {
  return `<article class="card" data-v="${d.verdict}">
  <header class="card-top">${verdictChip(d.verdict)}<span class="score" title="Deal score out of 100">${d.score}</span></header>
  <h3><a href="#/deal/${d.id}">${esc(d.product)}</a></h3>
  <p class="meta">${storeTag(d)}<span>${esc(d.catName)}</span></p>
  ${priceBlock(d)}
  ${priceMeter(d)}
  <p class="why">${esc(d.evidence[0])}</p>
  ${peersLine(d)}
  <footer class="card-foot">${checkedShort(d)}<a class="go" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.storeName)} →</a></footer>
</article>`;
}

export function resultsList(deals) {
  if (!deals.length) {
    return '<div class="empty"><h3>No deal matches all of that.</h3><p>Loosen a filter or clear the search to see more.</p></div>';
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}
