# SmartBuy Electronics & Furniture

**100 Websites Challenge · First e-commerce storefront · Frontend phase approved**

[View the live storefront](https://frankd-ux.github.io/smartbuy/) | [Design reference](docs/design/north-star.webp) | [Catalogue evidence](docs/CATALOGUE_NOTES.md)

SmartBuy is an independent portfolio concept for an electronics, furniture and household-goods retailer in Parow, Cape Town, South Africa. It turns historical SmartBuy TikTok promotions into a structured, searchable shopping experience. Visitors can discover products by department, compare advertised offers, save favourites, prepare a shopping list, and open a WhatsApp enquiry with Ali or Mia.

The frontend design was approved in December 2026. The project is the first e-commerce entry in Frank’s 100 Websites Challenge and establishes a foundation for future integration with a reusable commerce backend. It is an independent demonstration, not an official transactional store. Confirm prices, availability, and offer terms directly with SmartBuy.

## The design challenge

A social-media promotion is useful for attracting attention, but a chronological feed is difficult to search, compare and revisit when a retailer sells across many departments. The design goal was to give that assortment a permanent, organised digital storefront while preserving the value-led character of the original promotions.

Three priorities drove the design:

- **Product discovery:** make search, department navigation and product prices immediately recognisable, including for shoppers on mobile devices.
- **Commercial clarity:** communicate deals prominently without inventing discounts, stock levels, ratings or other claims that were not supported by the supplied promotions.
- **A practical path to purchase:** retain the retailer's existing telephone and WhatsApp enquiry channels while preparing the visual structure for a future fully transactional store.

## Design process and visual direction

The chosen concept, **The Digital Megastore**, takes a familiar department-store approach. The design intentionally favours predictable retail conventions over experimental navigation. Customers should be able to understand how to browse, search, save an item or build a cart without first learning a new interface.

![Approved SmartBuy North Star design reference (concept artwork, not a live screenshot)](docs/design/north-star.webp)

1. **Discovery:** review the retailer's social promotions and supplied imagery. The 31 screenshots informed 30 distinct offerings across nine departments; repeated promotions were consolidated.
2. **Art direction:** agree on a campaign-led homepage, dense but readable retail hierarchy and a consistent navy, yellow and red visual system. The approved North Star guided the implementation rather than serving as a flattened page image.
3. **Component design:** translate the concept into reusable navigation, department tiles, product cards, catalogue filters, product details, deal banners and shopping controls.
4. **Asset production:** generate individual WebP campaign and product illustrations; preserve actual text, controls and prices as accessible HTML. Fill the remaining 17 catalogue image gaps with dedicated concept renders.
5. **Refinement:** add a responsive map and clearly identifiable telephone, WhatsApp and TikTok links to the contact experience. Review desktop and mobile layouts before approving the frontend.

### Colour rationale

| Colour | Role | Design intent |
| --- | --- | --- |
| Navy `#06234C` | Masthead, navigation and brand foundation | A stable, dependable visual anchor for higher-consideration purchases such as furniture and appliances. |
| Yellow `#FFD600` | Category bar, primary calls to action and wordmark accents | An energetic, highly visible value-retail cue; dark text on yellow makes the next action easy to identify. |
| Red `#ED0026` | Deals and promotional accents | Draws attention to offers without competing with every primary action. Darker red `#BC0020` is used for text and selected controls. |
| Off-white `#F5F6F8` | Neutral panels and surfaces | Separates content groups while allowing colourful product artwork and pricing to stand out. |
| Deep navy `#061B39` | Headings and supporting brand surfaces | Maintains a coherent hierarchy and strong contrast across the storefront. |

These associations describe the design intent, not measured effects on customer behaviour. Montserrat supplies bold, compact display headings and Inter provides a readable interface for specifications, contact information, prices and filters. Both fonts are served locally. The palette is implemented as shared CSS custom properties so the visual system remains consistent across screens.

### Shopping experience

The homepage leads from a campaign hero into departments, Hot Deals and Smart Combos. The persistent retail navigation gives shoppers predictable routes into the catalogue, while individual product pages provide a dedicated space for information and enquiries. Search, sorting and filters reduce the effort of navigating a broad assortment. Wishlist and cart persistence support shoppers who return later.

At smaller widths, the hero stacks, tiles wrap, and the category drawer keeps navigation usable. The contact page combines the physical store address, a responsive Google Maps embed, a directions link and contact actions with recognisable platform icons. Text remains present alongside icons for clarity and accessibility.

## Technology and implementation choices

| Technology | Purpose |
| --- | --- |
| Next.js App Router, React and TypeScript | Component-based storefront, typed catalogue and prerendered routes. |
| CSS custom properties and responsive layouts | Shared design tokens, grids, fluid spacing, keyboard-focus states and mobile adaptation. |
| JSON catalogue and business data | A central, inspectable source for the demonstration assortment and contact information. |
| Browser storage | Persistent wishlist and cart without a backend dependency during the concept phase. |
| WebP and locally bundled fonts/icons | Optimised, repository-managed visual assets with predictable base-path handling. |
| Playwright, Chromium and axe-core | Behavioural, responsive and automated accessibility checks. |
| GitHub Actions and Pages | Repeatable static build and deployment of the public demonstration. |

Static export was selected for this phase to deliver a working, independently hosted frontend without introducing an operational database, payment integration or infrastructure dependency. This is a demonstration architecture; browser storage and static data are not authoritative commerce records.

## Run locally

Use Node.js 22.18 or newer in the existing SmartBuy repository.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/`. To preview the exported site, run `npm run build` and then `npm run preview`. The static preview runs at `http://127.0.0.1:4173/`.

## Design implementation references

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

These results are the recorded frontend verification baseline; a documentation-only change does not constitute a fresh browser test run.

The browser suite covers 320, 375, 768, and 1440 px layouts, responsive navigation, keyboard focus, catalogue search and empty results, sorting and filter reset, wishlist and cart persistence, variant and quantity arithmetic, historical versus enquiry-only prices, and WhatsApp encoding with intercepted navigation. Each run requested all 46 storefront routes, the original 12 images, and `.nojekyll`. Axe reported zero violations in the six scanned states, including expanded search, filtered results, a populated enquiry, and the open mobile drawer. Desktop and mobile homepage screenshots in `test-results/` were compared with the design boards.

The [contact tests](tests/contact.spec.ts) verify destinations, clickable icons and labels, icon size and alignment, column alignment, keyboard focus, hover states, and no horizontal overflow at the same four widths. The desktop and mobile Axe scans of Sales contacts and the footer reported zero violations. Playwright saves 375px and 1440px review screenshots to `test-results/`.

## GitHub Pages

The [GitHub Pages workflow](.github/workflows/pages.yml) runs automatically on pushes to `main`, including merged pull requests. It builds with `NEXT_PUBLIC_BASE_PATH=/smartbuy`, uploads `out/`, and deploys the artifact after the build passes. You can also run it manually from `main`. The Pages source is GitHub Actions. The export uses trailing-slash routes, repo-prefixed asset URLs, static WebP images, and `.nojekyll`. [GitHub Pages configuration](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Next.js static export guide](https://nextjs.org/docs/app/guides/static-exports) · [Pages artifact action](https://github.com/actions/upload-pages-artifact/tree/v5)

To preview that mount locally, run `NEXT_PUBLIC_BASE_PATH=/smartbuy npm run build` followed by `NEXT_PUBLIC_BASE_PATH=/smartbuy npm run preview`, then open `http://127.0.0.1:4173/smartbuy/`. Rebuild without the environment variable for the root mount.

## Frontend milestone and next phase

| Scope | Status |
| --- | --- |
| Responsive storefront and approved visual direction | Complete for the frontend concept |
| Search, filters, product details, wishlist, cart and enquiry handoff | Implemented in the static demonstration |
| Contact page, directions map and contact icons | Implemented |
| Official branding, exact product photography and verified store data | Awaiting retailer-provided materials |
| Live catalogue, inventory, transactional checkout and order management | Future backend integration |
| Staff management portal | Future backend integration |

The next phase is planned around **Isitolo**, a separate reusable headless commerce engine rather than a SmartBuy-only server. The intended solution uses a C# / ASP.NET Core API, a Blazor management portal, PostgreSQL and containerised deployment. Each business should be able to run an isolated instance, keeping failures in one store from automatically affecting the others.

The proposed integration boundary is:

```mermaid
flowchart LR
    Customer[Customer] --> Storefront[SmartBuy Next.js storefront]
    Staff[Store staff] --> Portal[Blazor management portal]
    Storefront --> API[Isitolo ASP.NET Core API]
    Portal --> API
    API --> Database[(PostgreSQL)]
```

The diagram describes the **future architecture**, not an already deployed integration. Staff would manage products, SKU images, stock, availability, prices, promotions and orders through the management portal, and the storefront would consume the published API data. The commerce engine should remain independent of SmartBuy's visual identity so it can support later storefronts and, eventually, physical retail and POS integrations.

The current approved visual design will be preserved as the baseline when the catalogue is connected to live data. Payment handling, server-side stock validation and transactional order workflows must be implemented and verified separately before a production launch.

## Known gaps

All 30 offerings await verified product photography. All 30 listings have labelled illustrations. Seventeen use dedicated product renders and thirteen retain their original representative images. The wordmark is provisional. Current prices, stock, offer terms, opening hours, delivery, and lay-by details require confirmation from the retailer. The storefront is an independent portfolio concept with an enquiry-only handoff.
