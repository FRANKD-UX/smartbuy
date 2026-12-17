# SmartBuy — The Digital Megastore

**100 Websites Challenge | E-commerce storefront concept | Design and content starter kit**

This is the first e-commerce entry in Frank's challenge. The goal is to translate SmartBuy's energetic social-media promotions into a structured, accessible, responsive shopping experience. This repository contains the approved North Star, independent generated photographic assets, a 30-offering catalogue and the implementation brief. The application has not yet been implemented.

## Quick start
Clone into `~/RiderProjects/smartbuy`:
```bash
mkdir -p ~/RiderProjects
cd ~/RiderProjects
git clone https://github.com/FRANKD-UX/smartbuy.git
cd smartbuy
```
If already cloned: `git pull --ff-only origin main`.

Open this folder in Codex and ask it to read and execute [CODEX_PROMPT.md](CODEX_PROMPT.md). Read [AGENTS.md](AGENTS.md) first.

## Approved North Star
![Approved seasonal homepage concept](docs/design/north-star.webp)

- [Desktop storefront reference](docs/design/homepage-board.webp)
- [Shopping UX and component reference](docs/design/ui-board.webp)

The homepage hierarchy, color usage and density are intentional. Navy (#06234C) provides a dependable retail foundation, yellow (#FFD600) makes categories and calls to action highly visible, red (#ED0026) is reserved for genuine promotional emphasis, and off-white (#F5F6F8) keeps dense product layouts clean. Montserrat for display/heading text; Inter for interface/body. The Christmas composition is a replaceable campaign layer, not a permanent visual identity.

## Repository contents
- `docs/design/`: approved reference boards (not literal source images or factual data).
- `public/assets/`: 12 independently generated, optimized WebP assets.
- `data/catalogue.json`: 30 historical advertised offerings, 9 department entries, price types and media status.
- `data/business.json`: business contact information and explicit policy uncertainty.
- `docs/ASSETS.md`: asset provenance and usage.
- `docs/CATALOGUE_NOTES.md`: evidence, limitations and safe publishing rules.
- `CODEX_PROMPT.md`: implement, test and prepare deployment.

## Scope and status
Frontend-only portfolio demonstration, with static catalogue, accessible product browsing, cart, wishlist and WhatsApp hand-off for customer enquiries. No live inventory, payments, account authentication, order confirmation or fabricated reviews, savings, guarantees or shipping claims. All prices are historical advertisements pending confirmation. Photos and logo concept are AI-generated illustrations, not official brand assets or verified product photos. Exact product media is still needed for publication-quality merchandising.

Brand/client approval and offer verification are required before representing the concept as SmartBuy's official store. This repository is initially private.
