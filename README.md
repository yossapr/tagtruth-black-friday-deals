# tagtruth-black-friday-deals

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/yossapr/tagtruth-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/yossapr/tagtruth-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**TagTruth** is a static Black Friday and Cyber Monday deal finder. Every deal was found and checked by an AI agent on
Nov 28, 2026: the sale price, the store's regular price, the seller and the stock state were read on the Best Buy and
Walmart product pages; Amazon prices come from named deals sources (Engadget, 9to5Toys), since Amazon refuses automated
readers; apple.com confirms Apple's usual prices. Each deal shows when and where its price was read.

Each deal also gets an honest verdict with its evidence:

| Verdict | Rule |
| --- | --- |
| New low | a named deals source called this price an all-time low, and the listing is at or under it |
| Strong price | 30%+ under the store's own regular price, sold by the store, not cheaper at another store checked |
| Fair cut | 15-29% off |
| Routine | a small cut, or cheaper at another store checked |
| Inflated "was"? | a marketplace seller's own list price, a refurbished unit priced against new, or a 65%+ cut |

Search, filters (store, category, minimum discount, verdict) and sort live in the URL hash, so every view is a link.
No build step, no framework, no network request: `app/` is plain HTML, CSS and ES modules.

```
app/
  index.html        page shell
  style.css         the whole look
  data/deals.js     the deals as read (store, id, product, prices, check time, evidence)
  data/stores.js    stores, deal sources, link builders, condition text
  js/catalog.js     raw rows -> listings (ids, links, provenance, same product across stores)
  js/verdict.js     the "is it really a deal?" signal and deal score
  js/filters.js     search, filters, sort, URL hash state
  js/panel.js       filter panel, search bar, active-filter strip
  js/cards.js       deal card and results grid
  js/detail.js      one deal: evidence, price math, score breakdown, store comparison
  js/compare.js     "same product, different stores" strip
  js/main.js        boot, routing, events
```

## Run it

```sh
node serve.ts                                   # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: app/, screenshots/, dossier.json
node tools/capture.mjs && python tools/shoot.py       # screenshots (with serve.ts on port 8093)
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
