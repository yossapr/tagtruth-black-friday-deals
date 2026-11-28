// One deal on its own page: the verdict and every piece of evidence behind it, the price arithmetic, the same product
// at other stores, where and when the price was read, the shopper's conditions, and nearby deals.

import { checkedLine, dealCard, esc, priceBlock, priceMeter, storeTag, verdictChip } from './cards.js';
import { money, VERDICTS } from './verdict.js';

function compareTable(d) {
  const rows = [d, ...d.peers].sort((a, b) => a.sale - b.sale);
  const best = rows[0].sale;
  const body = rows.map((r) => `<tr${r === d ? ' class="this"' : ''}><td>${storeTag(r)}</td><td>${money(r.sale)}${r.sale === best ? ' <b class="best">lowest</b>' : ''}</td><td><s>${money(r.usual)}</s></td><td>−${r.pct}%</td><td>${esc(r.at)} UTC, ${esc(r.readAt)}</td><td><a href="${esc(r.url)}" target="_blank" rel="noopener">Open</a></td></tr>`).join('');
  const title = rows.length > 1 ? `Same product at ${rows.length} stores` : 'Price as read';
  return `<section class="box"><h2>${title}</h2><table class="compare"><thead><tr><th>Store</th><th>Sale</th><th>Usual</th><th>Off</th><th>Checked</th><th></th></tr></thead><tbody>${body}</tbody></table></section>`;
}

export function dealPage(d, all) {
  const v = VERDICTS[d.verdict];
  const evidence = d.evidence.map((e) => `<li>${esc(e)}</li>`).join('');
  const related = all.filter((x) => x.cat === d.cat && x.id !== d.id).sort((a, b) => b.score - a.score).slice(0, 3);
  return `<a class="back" href="#/">← All deals</a>
<div class="detail">
  <section class="box lead">
    <p class="meta">${storeTag(d)}<span>${esc(d.catName)}</span><span>${esc(d.brand)}</span></p>
    <h1>${esc(d.product)}</h1>
    ${priceBlock(d)}
    <p class="math">${money(d.usual)} usual − ${money(d.sale)} sale = ${money(d.save)} saved (${d.pct}%)</p>
    <a class="go big" href="${esc(d.url)}" target="_blank" rel="noopener">Go to ${esc(d.storeName)} →</a>
    ${checkedLine(d)}
    ${d.condition ? `<p class="cond">${esc(d.condition)}</p>` : ''}
  </section>
  <section class="box signal" data-v="${d.verdict}">
    <h2>Is it really a deal? ${verdictChip(d.verdict)} <span class="score">${d.score}<small>/100</small></span></h2>
    <p class="blurb">${esc(v.blurb)}</p>
    <ul class="evidence">${evidence}</ul>
    ${priceMeter(d)}
    <p class="parts"><b>Score:</b> ${d.scoreParts.map(([label, n]) => `<span class="${n < 0 ? 'neg' : ''}">${n > 0 ? '+' : ''}${n} ${esc(label)}</span>`).join('')}<span class="sum">= ${d.score}</span></p>
    <p class="source">Price source: <a href="${esc(d.readUrl)}" target="_blank" rel="noopener">${esc(d.readAt)}</a>. ${esc(d.readNote)}</p>
  </section>
  ${compareTable(d)}
</div>
${related.length ? `<h2 class="more">More ${esc(d.catName.toLowerCase())}</h2><div class="grid">${related.map(dealCard).join('')}</div>` : ''}`;
}

export function missingPage() {
  return '<div class="empty"><h3>That deal is not in this list.</h3><p><a href="#/">Back to all deals</a></p></div>';
}
