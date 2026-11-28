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

function pickVerdict(deal, pct, cheaper) {
  if (deal.refurb && pct >= 40) {
    return ['suspect', `Refurbished unit measured against a ${money(deal.usual)} “was” price set by the seller.`];
  }
  if (deal.seller && pct >= 55) {
    return ['suspect', `${pct}% off a list price the marketplace seller set itself, not the store’s own price.`];
  }
  if (pct >= 65 && !deal.claim) {
    return ['suspect', `${pct}% off: list prices this far above the sale are rarely what shoppers paid. Judge the ${money(deal.sale)} on its own.`];
  }
  if (deal.claimPrice && deal.claimKind !== 'match' && deal.sale <= deal.claimPrice * 1.01) {
    return ['low', deal.claim];
  }
  if (cheaper) {
    return ['routine', `${money(cheaper.sale)} at ${cheaper.storeName}, ${money(deal.sale - cheaper.sale)} less than here.`];
  }
  if (pct >= 30 && !deal.seller) return ['strong', `${pct}% under the store’s regular ${money(deal.usual)}.`];
  if (pct >= 15) return ['fair', `${pct}% off the regular ${money(deal.usual)}.`];
  return ['routine', `Only ${pct}% off the regular ${money(deal.usual)}.`];
}

function scoreDeal(deal, verdict, pct, cheaper) {
  let score = Math.min(pct, 60);
  if (verdict === 'low') score += 36;
  if (verdict === 'strong') score += 12;
  if (verdict === 'suspect') score -= 35;
  if (cheaper) score -= 15;
  if (!deal.seller) score += 8;
  if (deal.usualSeen || deal.claimKind === 'match') score += 6;
  const [stars = 0, reviews = 0] = deal.rating || [];
  if (stars >= 4.5 && reviews >= 500) score += 7;
  else if (stars >= 4.3 && reviews >= 100) score += 4;
  return Math.max(1, Math.min(99, Math.round(score)));
}

// peers: the other listings of the same product (deal.group) at other stores, already enriched with storeName.
export function judgeDeal(deal, peers) {
  const pct = percentOff(deal);
  const others = peers.filter((p) => p.store !== deal.store).sort((a, b) => a.sale - b.sale);
  const cheaper = others.find((p) => p.sale < deal.sale * 0.97) || null;
  const [verdict, headline] = pickVerdict(deal, pct, cheaper);
  const evidence = [headline];
  if (deal.claim && deal.claim !== headline) evidence.push(deal.claim);
  for (const p of others) {
    if (p === cheaper) continue;
    const diff = deal.sale - p.sale;
    evidence.push(Math.abs(diff) < 1 ? `Same price at ${p.storeName} (${money(p.sale)}).` : `${money(p.sale)} at ${p.storeName}.`);
  }
  if (deal.seller) evidence.push(`Seller: ${deal.seller}.`);
  const [stars, reviews] = deal.rating || [];
  if (reviews) evidence.push(`${stars}★ from ${reviews.toLocaleString('en-US')} store reviews.`);
  return { pct, save: +(deal.usual - deal.sale).toFixed(2), verdict, score: scoreDeal(deal, verdict, pct, cheaper), evidence, cheaper };
}

export { money };
