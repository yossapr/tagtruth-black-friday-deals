// The "is it really a deal?" signal. Each deal gets a verdict, a 0-100 score for sorting and the evidence behind
// both, built only from what was read: the store's own regular price, the seller, the same product at another store
// we checked, and what a named deals source said about the price.

export const VERDICTS = {
  low: { label: 'New low', blurb: 'A named deals source called this price an all-time low, and this listing is at or under it.' },
  strong: { label: 'Strong price', blurb: '30% or more off the store’s own regular price, sold by the store, and not cheaper at another store we checked.' },
  fair: { label: 'Fair cut', blurb: '15–29% off the store’s regular price: a real saving, not a remarkable one.' },
  routine: { label: 'Routine', blurb: 'A small cut, or the same item is cheaper at another store we checked.' },
  suspect: { label: 'Inflated “was”?', blurb: 'The discount leans on a list price a marketplace seller set, a refurbished unit priced against new, or a 65%+ cut.' },
};

export const VERDICT_ORDER = ['low', 'strong', 'fair', 'routine', 'suspect'];

const money = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export function percentOff(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

// ctx: cheaper (a cheaper listing elsewhere, or null), confirmed (another store or apple.com shows the same usual
// price), cheapest (this listing beats every other store checked by 3% or more).
function pickVerdict(deal, pct, { cheaper, confirmed, cheapest }) {
  if (deal.refurb && pct >= 40) {
    return ['suspect', `Refurbished unit measured against a ${money(deal.usual)} “was” price set by the seller.`];
  }
  if (deal.seller && pct >= 55) {
    return ['suspect', `${pct}% off a list price the marketplace seller set itself, not the store’s own price.`];
  }
  if (deal.usualKind === 'estimated' && pct >= 30 && !confirmed) {
    return ['suspect', `${pct}% off ${deal.storeName}’s own “estimated value” of ${money(deal.usual)}, a reference price, not one it charged.`];
  }
  if (pct >= 65 && !deal.claim && !confirmed) {
    return ['suspect', `${pct}% off: list prices this far above the sale are rarely what shoppers paid. Judge the ${money(deal.sale)} on its own.`];
  }
  if (deal.claimPrice && deal.claimKind !== 'match' && deal.sale <= deal.claimPrice * 1.01) {
    return ['low', deal.claim];
  }
  if (cheaper) {
    return ['routine', `${money(cheaper.sale)} at ${cheaper.storeName}, ${money(deal.sale - cheaper.sale)} less than here.`];
  }
  const ref = deal.usualKind === 'estimated' ? `${deal.storeName}’s estimated value of` : 'the regular';
  if (cheapest && pct >= 15 && !deal.seller) {
    return ['strong', `Lowest of ${deal.peerCount + 1} stores checked, and ${pct}% under the regular ${money(deal.usual)}${confirmed ? ' that the other store also lists' : ''}.`];
  }
  if (pct >= 30 && !deal.seller) return ['strong', `${pct}% under ${deal.storeName}’s regular ${money(deal.usual)}.`];
  if (pct >= 15) return ['fair', `${pct}% off ${ref} ${money(deal.usual)}.`];
  return ['routine', `Only ${pct}% off ${ref} ${money(deal.usual)}.`];
}

// The deal score and the parts it is built from, so the deal page can show the arithmetic.
function scoreDeal(deal, verdict, pct, { cheaper, cheapest }) {
  const parts = [[`${pct}% off (capped at 60)`, Math.min(pct, 60)]];
  if (verdict === 'low') parts.push(['reported all-time low', 36]);
  if (verdict === 'strong') parts.push(['strong-price verdict', 12]);
  if (verdict === 'suspect') parts.push(['doubtful “was” price', -35]);
  if (cheapest) parts.push(['cheapest store checked', 8]);
  if (cheaper) parts.push([`cheaper at ${cheaper.storeName}`, -15]);
  if (!deal.seller) parts.push(['sold by the store itself', 8]);
  if (deal.usualSeen || deal.claimKind === 'match') parts.push(['price confirmed by a 2nd source', 6]);
  const [stars = 0, reviews = 0] = deal.rating || [];
  if (stars >= 4.5 && reviews >= 500) parts.push([`${stars}★, ${reviews.toLocaleString('en-US')} reviews`, 7]);
  else if (stars >= 4.3 && reviews >= 100) parts.push([`${stars}★, ${reviews} reviews`, 4]);
  const total = parts.reduce((sum, [, n]) => sum + n, 0);
  return { score: Math.max(1, Math.min(99, Math.round(total))), scoreParts: parts };
}

// peers: the other listings of the same product (deal.group) at other stores, already enriched with storeName.
export function judgeDeal(deal, peers) {
  const pct = percentOff(deal);
  const others = peers.filter((p) => p.store !== deal.store).sort((a, b) => a.sale - b.sale);
  const cheaper = others.find((p) => p.sale < deal.sale * 0.97) || null;
  const ctx = {
    cheaper,
    confirmed: Boolean(deal.usualSeen) || others.some((p) => p.usual >= deal.usual * 0.95),
    cheapest: others.length > 0 && others.every((p) => p.sale >= deal.sale * 1.03),
  };
  const [verdict, headline] = pickVerdict({ ...deal, peerCount: others.length }, pct, ctx);
  const evidence = [headline];
  if (deal.claim && deal.claim !== headline) evidence.push(deal.claim);
  if (deal.note) evidence.push(deal.note);
  if (deal.storeClaim) evidence.push(`${deal.storeClaim} That is the store’s own claim, not an independent record.`);
  for (const p of others) {
    if (p === cheaper) continue;
    const diff = deal.sale - p.sale;
    evidence.push(Math.abs(diff) < 1 ? `Same price at ${p.storeName} (${money(p.sale)}).` : `${money(p.sale)} at ${p.storeName}.`);
  }
  if (deal.seller) evidence.push(`Seller: ${deal.seller}.`);
  const [stars, reviews] = deal.rating || [];
  if (reviews) evidence.push(`${stars}★ from ${reviews.toLocaleString('en-US')} store reviews.`);
  return { pct, save: +(deal.usual - deal.sale).toFixed(2), verdict, ...scoreDeal(deal, verdict, pct, ctx), evidence, cheaper };
}

export { money };
