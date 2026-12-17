# SmartBuy Electronics & Furniture

SmartBuy is the first e-commerce entry in Frank’s 100 Websites Challenge. This independent storefront concept turns historical SmartBuy TikTok promotions into a searchable catalogue. Visitors can save products, prepare a shopping list, and open a WhatsApp enquiry with Ali or Mia. Confirm prices, availability, and offer terms directly with SmartBuy.

## Run locally

Use Node.js 22.18 or newer in the existing SmartBuy repository.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/`. To preview the exported site, run `npm run build` and then `npm run preview`. The static preview runs at `http://127.0.0.1:4173/`.

## Design

The [approved North Star](docs/design/north-star.webp) sets the retail hierarchy. The [homepage board](docs/design/homepage-board.webp) informed the evergreen hero, and the [UI board](docs/design/ui-board.webp) informed mobile catalogue, product, and cart layouts. Navy anchors the masthead, yellow marks browse and cart actions, and red draws attention to advertised prices and deals. Montserrat and Inter are served locally. The mobile hero stacks its copy and artwork, department tiles wrap, and the category drawer gives keyboard users the same navigation.

The hero uses editable copy and imagery from [the campaign configuration](lib/campaign.ts). It defaults to the evergreen campaign. Optional seasonal campaigns use UTC date bounds and require a fresh export at each campaign change. A text wordmark preserves legibility at small widths. The Smart Combos feature links the two supplied illustrations to their respective listings. [Asset provenance](docs/ASSETS.md) documents the supplied imagery.

The Sales contacts panel pairs telephone and WhatsApp links in two columns. Each icon and label form a single link with a visible keyboard focus ring. Telephone icons use the storefront palette; the WhatsApp and TikTok SVGs retain their platform colours.

## Architecture and data

- `app/` contains Next.js App Router pages. Product and department routes are prerendered from the supplied catalogue. `components/` contains the shared navigation, listing, product, cart, enquiry, and contact UI.
- [Catalogue](data/catalogue.json) and [business](data/business.json) are the source of truth for 30 offerings, nine departments, and two sales contacts. [The typed catalogue module](lib/catalogue.ts) provides route and asset helpers and formats whole-rand amounts with `en-ZA`. [Build validation](scripts/validate-data.mts) checks identifiers, department references, nullable prices, media, contacts, and the four independent luggage amounts. The [catalogue notes](docs/CATALOGUE_NOTES.md) describe the source evidence.
- The cart and wishlist share a versioned browser storage record. The app validates persisted entries against the catalogue, merges repeated product/option lines, and separates historical fixed-price estimates from from-price, bulk, and enquiry-only items. The price filters use each listing’s advertised amount, including floors and bulk amounts, and omit unknown prices when a range is active. Price sorting places unknown amounts last.
- Product-specific enquiries start with the chosen product, option, and quantity. Cart enquiries use the editable cart. Names and fulfilment preferences stay in form state. The browser opens a composed WhatsApp draft only when the visitor clicks the link.
- The Contact page and footer share `ContactLinks` and `TikTokLink`. Contact destinations come from `data/business.json`, and the locally bundled brand SVGs use the same base-path helper as product imagery.

| Route | Purpose |
| --- | --- |
| `/` | Campaign, departments, featured deals, combos, and store links |
| `/products/` | Catalogue, search via `?q=`, filters, and sorting |
| `/departments/[id]/` | Nine category pages, including the virtual Combo Deals category |
| `/products/[slug]/` | Product details, confirmed options, related products, and enquiry actions |
| `/deals/` | Advertised combos and featured deals |
| `/wishlist/` and `/cart/` | Saved products and the editable shopping list |
| `/enquiry/` | WhatsApp draft for Ali or Mia |
| `/contact/` | Store address, public contact links, enquiries, and concept disclosure |

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
npm run test:subpath
```

Verified on 17 December 2026. ESLint, TypeScript, data validation, and production export passed. Chromium passed all 17 tests at the root and all 17 at `/smartbuy/`.

The browser suite covers 320, 375, 768, and 1440 px layouts, responsive navigation, keyboard focus, catalogue search and empty results, sorting and filter reset, wishlist and cart persistence, variant and quantity arithmetic, historical versus enquiry-only prices, and WhatsApp encoding with intercepted navigation. Each run requested all 46 storefront routes, the original 12 images, and `.nojekyll`. Axe reported zero violations in the six scanned states, including expanded search, filtered results, a populated enquiry, and the open mobile drawer. Desktop and mobile homepage screenshots in `test-results/` were compared with the design boards.

The [contact tests](tests/contact.spec.ts) verify destinations, clickable icons and labels, icon size and alignment, column alignment, keyboard focus, hover states, and no horizontal overflow at the same four widths. The desktop and mobile Axe scans of Sales contacts and the footer reported zero violations. Playwright saves 375px and 1440px review screenshots to `test-results/`.

## GitHub Pages

The [GitHub Pages workflow](.github/workflows/pages.yml) runs automatically on pushes to `main`, including merged pull requests. It builds with `NEXT_PUBLIC_BASE_PATH=/smartbuy`, uploads `out/`, and deploys the artifact after the build passes. You can also run it manually from `main`. The Pages source is GitHub Actions. The export uses trailing-slash routes, repo-prefixed asset URLs, static WebP images, and `.nojekyll`. [GitHub Pages configuration](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Next.js static export guide](https://nextjs.org/docs/app/guides/static-exports) · [Pages artifact action](https://github.com/actions/upload-pages-artifact/tree/v5)

To preview that mount locally, run `NEXT_PUBLIC_BASE_PATH=/smartbuy npm run build` followed by `NEXT_PUBLIC_BASE_PATH=/smartbuy npm run preview`, then open `http://127.0.0.1:4173/smartbuy/`. Rebuild without the environment variable for the root mount.

## Known gaps

All 30 offerings await verified product photography. All 30 listings have labelled illustrations. Seventeen use dedicated product renders and thirteen retain their original representative images. The wordmark is provisional. Current prices, stock, offer terms, opening hours, delivery, and lay-by details require confirmation from the retailer. The storefront is an independent portfolio concept with an enquiry-only handoff.
