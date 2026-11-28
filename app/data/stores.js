// The stores and deal sources behind every listing: who sells it, how its link is built and how its price was read.

export const CHECK_DAY = '2026-11-28';

export const STORES = {
  bestbuy: {
    name: 'Best Buy',
    short: 'BBY',
    color: '#1d4fd8',
    link: (path) => `https://www.bestbuy.com/product/${path}`,
    method: 'Read on the Best Buy product page: current price, Best Buy regular price and saving, stock state.',
  },
  walmart: {
    name: 'Walmart',
    short: 'WMT',
    color: '#0b6fc2',
    link: (path) => `https://www.walmart.com/ip/${path}`,
    method: 'Read on Walmart.com’s Black Friday deals page: current price, Walmart “was” price and seller.',
  },
  amazon: {
    name: 'Amazon',
    short: 'AMZ',
    color: '#c2620b',
    link: (asin) => `https://www.amazon.com/dp/${asin}`,
    method: 'Amazon blocks automated readers, so the price comes from a named deals source that links the Amazon listing.',
  },
};

export const SOURCES = {
  engadget: {
    name: 'Engadget',
    url: 'https://www.engadget.com/2328876/black-friday-2026-deals-on-reviewed-gadgets/',
    note: 'Engadget Black Friday 2026 roundup of reviewed gadgets (posted Nov 25, 2026), read Nov 28.',
  },
  ninetofive: {
    name: '9to5Toys',
    url: 'https://9to5toys.com/guides/black-friday-2026/',
    note: '9to5Toys Black Friday 2026 posts dated Nov 27, 2026, read Nov 28.',
  },
  apple: {
    name: 'apple.com',
    url: 'https://www.apple.com/shop/buy-mac/macbook-air',
    note: 'Apple’s own store price, read Nov 28 at 07:14 UTC, used to confirm the usual price.',
  },
};

// Condition text a shopper needs before acting, keyed by the badge a store showed on the deal.
export const CONDITIONS = {
  doorbuster: 'Best Buy Doorbuster: limited quantities, no rainchecks; the banner said the run ends Nov 28.',
  blackfriday: 'Best Buy Black Friday price, shown with the regular price and saving on the product page.',
  walmartbf: 'Walmart “Black Friday Deal” badge on the listing.',
  marketplace: 'Sold by a marketplace seller, not the store itself: the “was” price is the seller’s own.',
  restored: 'Restored (refurbished) unit from a marketplace seller.',
  source: 'Price as the deals source printed it; Amazon prices move fast, so open the link to confirm.',
};
