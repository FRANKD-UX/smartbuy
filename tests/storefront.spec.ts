import { readdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import catalogue from "../data/catalogue.json" with { type: "json" };
import { rand } from "../lib/catalogue";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const path = (route: string) => `${base}${route}`;

for (const width of [320, 375, 768, 1440]) {
  test(`responsive storefront at ${width}px, with working navigation and assets`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    page.on("response", response => { if (response.status() >= 400 && response.url().startsWith(info.project.use.baseURL!)) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(path("/"));
    await expect(page.getByRole("heading", { name: "Big deals. Bigger possibilities." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse the deals" })).toHaveAttribute("href", path("/deals/"));
    await expect(page.locator(".departments li")).toHaveCount(9);
    await expect(page.getByRole("heading", { name: "Smart Combos" })).toBeVisible();
    await expect(page.locator(".hot-grid article")).toHaveCount(5);
    const bodyWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
    expect(await bodyWidth()).toBeLessThanOrEqual(width);
    await page.locator("main img").evaluateAll(images => images.forEach(image => { (image as HTMLImageElement).loading = "eager"; }));
    await expect.poll(() => page.locator("main img").evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    if (width === 375 || width === 1440) {
      await page.screenshot({ path: info.outputPath(`home-${width}.png`), fullPage: true });
    }
    const electronics = width <= 720
      ? page.getByRole("link", { name: "Electronics", exact: true })
      : page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Electronics" });
    await electronics.click();
    await expect(page).toHaveURL(new RegExp(`${path("/departments/electronics/")}$`));
    await expect(page.getByRole("heading", { name: "Electronics", exact: true })).toBeVisible();
    expect(await bodyWidth()).toBeLessThanOrEqual(width);
    await page.getByRole("heading", { name: "Yachisa 32-inch smart TV" }).getByRole("link").click();
    await expect(page.getByRole("heading", { name: "Yachisa 32-inch smart TV", exact: true, level: 1 })).toBeVisible();
    expect(await bodyWidth()).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
    await page.getByRole("link", { name: "Cart 1 item", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Enquiry summary" })).toBeVisible();
    expect(await bodyWidth()).toBeLessThanOrEqual(width);
    await page.getByRole("link", { name: "Prepare order enquiry" }).click();
    await expect(page.getByRole("heading", { name: "Contact SmartBuy" })).toBeVisible();
    expect(await bodyWidth()).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test("department drawer traps focus, closes with Escape and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto(path("/"));
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const opener = page.getByRole("button", { name: "Open departments" });
  await opener.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Close departments" })).toBeFocused();
  for (let index = 0; index < 14; index++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement?.closest("dialog")))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await drawer.getByRole("link", { name: "Cleaning Essentials" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Cleaning Essentials" })).toBeVisible();
  await expect(drawer).toBeHidden();
});

test("keyboard search suggestions, no results, query filters, price sort and reset", async ({ page }) => {
  await page.goto(path("/"));
  const search = page.getByRole("combobox", { name: "Search the catalogue" });
  await search.fill("yachisa tv");
  await expect(page.getByRole("option", { name: "Yachisa 32-inch smart TV" })).toBeVisible();
  await search.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Yachisa 32-inch smart TV" })).toHaveAttribute("aria-selected", "true");
  await search.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Yachisa 32-inch smart TV" })).toBeVisible();
  await search.fill("no-such-product");
  await expect(page.getByText("No matching suggestions")).toBeVisible();
  await search.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "No products match" })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator("main article")).toHaveCount(30);
  await search.fill("smart TV");
  await search.press("Enter");
  await expect(page.locator("main article")).toHaveCount(4);
  await page.getByRole("button", { name: "Remove search filter" }).click();
  await expect(page.locator("main article")).toHaveCount(30);
  await page.getByRole("combobox", { name: "Department", exact: true }).selectOption("appliances");
  await page.getByLabel("Sort by").selectOption("low");
  const headings = page.locator("main article h3");
  await expect(headings.first()).toHaveText("Standing fans");
  await expect(headings.last()).toHaveText("Goldair 13-in-1 ice cream maker");
  await page.getByLabel("Sort by").selectOption("high");
  await expect(headings.first()).toHaveText("Hisense 200L chest freezer");
  await expect(headings.last()).toHaveText("Goldair 13-in-1 ice cream maker");
  await page.getByLabel("Sort by").selectOption("name");
  await expect(headings.first()).toHaveText("Digimark sewing machines");
  await page.getByLabel("Min advertised price (R)").fill("2000");
  await page.getByLabel("Max advertised price (R)").fill("3000");
  await expect(headings).toHaveText(["Top-load washing machines (6–21kg advertised range)"]);
  await page.getByLabel("Max advertised price (R)").fill("1000");
  await expect(page.locator("main").getByRole("alert")).toContainText("valid price range");
  await page.getByRole("button", { name: "Remove price filter" }).click();
  await expect(page.getByLabel("Min advertised price (R)")).toBeFocused();
  await expect(headings).toHaveCount(5);
  await page.getByRole("button", { name: "Remove department filter" }).click();
  await expect(page.getByRole("combobox", { name: "Department", exact: true })).toBeFocused();
  await expect(headings).toHaveCount(30);
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByLabel("Sort by")).toHaveValue("featured");
});

test("wishlist survives refresh and can be emptied", async ({ page }) => {
  await page.goto(path("/wishlist/"));
  await expect(page.getByRole("heading", { name: "Your wishlist is empty" })).toBeVisible();
  await page.goto(path("/products/cast-iron-pot-set/"));
  const save = page.getByRole("button", { name: "Wishlist: 7-piece cast iron pot set" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Wishlist 1 item" }).click();
  await expect(page.getByRole("heading", { name: "Your wishlist", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "7-piece cast iron pot set" })).toBeVisible();
  await save.click();
  await expect(page.getByRole("heading", { name: "Your wishlist is empty" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Wishlist 0 items" })).toBeVisible();
});

test("cart options, quantities, merged lines, historical amounts and opt-in WhatsApp", async ({ page, context }) => {
  const luggage = "3-piece travelling trolley bag set";
  await page.goto(path("/cart/"));
  await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
  await page.goto(path("/products/travelling-trolley-set/"));
  for (const [name, amount] of [["Small", 250], ["Medium", 350], ["Large", 450], ["3-piece set", 920]] as const) {
    await expect(page.getByRole("radio", { name: `${name} ${rand(amount)}`, exact: true })).toBeVisible();
  }
  await page.getByRole("radio", { name: /medium/i }).check();
  await page.getByRole("button", { name: `Increase quantity for ${luggage}` }).click();
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await page.getByRole("radio", { name: /small/i }).check();
  await page.getByRole("button", { name: `Decrease quantity for ${luggage}` }).click();
  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  for (const slug of ["plastic-storage", "wallpaper-roll", "standing-fans", "goldair-ice-cream-maker"]) {
    await page.goto(path(`/products/${slug}/`));
    await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  }
  await page.getByRole("link", { name: "Cart 7 items" }).click();
  await expect(page.getByRole("heading", { name: "Your cart", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "Cart 7 items" })).toBeVisible();
  const subtotal = page.locator(".summary dl > div", { hasText: "Historical subtotal" }).locator("dd");
  const enquiryCount = page.locator(".summary dl > div", { hasText: "Enquiry-only quantity" }).locator("dd");
  await expect(subtotal).toHaveText(rand(950));
  await expect(enquiryCount).toHaveText("4");
  await page.getByLabel(`Option for ${luggage}`).filter({ has: page.locator("option:checked[value='small']") }).selectOption("medium");
  await expect(page.getByLabel(`Option for ${luggage}`)).toHaveCount(1);
  await expect(subtotal).toHaveText(rand(1050));
  await page.getByRole("link", { name: "Prepare order enquiry" }).click();
  await expect(page.getByRole("button", { name: "Open WhatsApp enquiry" })).toBeDisabled();
  await page.getByRole("button", { name: `Decrease quantity for ${luggage}` }).click();
  await expect(subtotal).toHaveText(rand(700));
  await page.getByRole("button", { name: "Remove Wallpaper roll (1.2 × 3 m)" }).click();
  await expect(enquiryCount).toHaveText("3");
  await page.getByLabel("First name (optional)").fill("Ana & Jo");
  await page.getByLabel("Delivery or collection (optional)").selectOption({ label: "Enquire about delivery" });
  await page.getByRole("radio", { name: /Ali/ }).check();
  const whatsapp = page.getByRole("link", { name: "Open WhatsApp enquiry" });
  await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa.me\/27616094988\?text=/);
  await page.getByRole("radio", { name: /Mia/ }).check();
  const href = (await whatsapp.getAttribute("href"))!;
  expect(href).toContain("https://wa.me/27675827293?text=");
  expect(href).toContain("Ana%20%26%20Jo");
  const message = new URL(href).searchParams.get("text");
  expect(message).toContain(`2 × ${luggage} (Medium) — ${rand(350)} each`);
  expect(message).toContain("Standing fans — Bulk from");
  expect(message).toContain("Goldair 13-in-1 ice cream maker — price enquiry");
  expect(message).toContain("Please confirm current price, stock, availability and final total.");
  expect(message).toContain("Please let me know the delivery options and fees.");
  expect(context.pages()).toHaveLength(1);
  await context.route("https://wa.me/**", route => route.fulfill({ status: 200, body: "Intercepted test enquiry" }));
  const popup = page.waitForEvent("popup");
  await whatsapp.click();
  const opened = await popup;
  await expect(opened).toHaveURL(href);
  await page.reload();
  await expect(page.getByLabel("First name (optional)")).toBeEmpty();
  await expect(subtotal).toHaveText(rand(700));
});

test("product-specific enquiry keeps the cart untouched", async ({ page }) => {
  await page.goto(path("/products/travelling-trolley-set/"));
  await page.getByRole("radio", { name: /large/i }).check();
  await page.getByRole("button", { name: /Increase quantity/ }).click();
  await page.getByRole("link", { name: "Enquire about this product" }).click();
  await expect(page.getByLabel(/Option for/)).toHaveValue("large");
  await expect(page.locator(".summary dl > div", { hasText: "Historical subtotal" }).locator("dd")).toHaveText(rand(900));
  await expect(page.getByRole("link", { name: "Cart 0 items" })).toBeVisible();
});

test("persisted data rejects malformed lines and obsolete versions", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("smartbuy.shopping", JSON.stringify({
    version: 1,
    favorites: ["wallpaper-roll", "wallpaper-roll", "missing"],
    cart: [
      { productId: "missing", optionId: null, quantity: 1 },
      { productId: "travelling-trolley-set", optionId: "invalid", quantity: 1 },
      { productId: "wallpaper-roll", optionId: null, quantity: -3 },
      { productId: "cast-iron-pot-set", optionId: null, quantity: 2 },
    ],
  })));
  await page.goto(path("/cart/"));
  await expect(page.getByRole("link", { name: "Wishlist 1 item" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart 2 items" })).toBeVisible();
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await page.evaluate(() => localStorage.setItem("smartbuy.shopping", '{"version":0,"cart":[],"favorites":[]}'));
  const second = await page.context().newPage();
  await second.goto(path("/"));
  await expect(second.getByRole("link", { name: "Cart 0 items" })).toBeVisible();
});

test("all static routes and supplied images resolve at the configured mount", async ({ request }) => {
  const routes = ["/", "/products/", "/deals/", "/cart/", "/wishlist/", "/enquiry/", "/contact/",
    ...catalogue.departments.map(item => `/departments/${item.id}/`),
    ...catalogue.products.map(item => `/products/${item.slug}/`)];
  const publicFiles = await readdir("public/assets", { recursive: true });
  const assets = publicFiles.filter(file => file.endsWith(".webp")).map(file => `/assets/${file}`);
  expect(routes).toHaveLength(46);
  expect(assets.length).toBeGreaterThanOrEqual(29);
  for (const product of catalogue.products) {
    expect(product.media.src, product.id).toBeTruthy();
    expect(assets).toContain(`/${product.media.src}`);
  }
  const responses = await Promise.all([...routes, ...assets, "/.nojekyll"].map(route => request.get(path(route))));
  for (const response of responses) expect(response, response.url()).toBeOK();
  for (const response of responses.slice(0, routes.length)) {
    const html = await response.text();
    const staticRefs = [...html.matchAll(/(?:src|href)="([^"]*(?:\/_next\/|\/assets\/)[^"]*)"/g)].map(match => match[1]);
    expect(staticRefs.length).toBeGreaterThan(0);
    expect(staticRefs.every(ref => ref.startsWith(path("/")))).toBe(true);
  }
  if (base) expect((await request.get("/products/")).status()).toBe(404);
});

test("automated accessibility scans of storefront, filters, populated enquiry and mobile drawer", async ({ page }) => {
  const scan = async () => {
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([]);
  };
  await page.goto(path("/"));
  await scan();
  await page.getByRole("combobox", { name: "Search the catalogue" }).fill("yachisa");
  await expect(page.getByRole("listbox")).toBeVisible();
  await scan();
  await page.getByRole("link", { name: "See all search results" }).click();
  await expect(page.getByRole("heading", { name: /Results for/ })).toBeVisible();
  await page.getByRole("combobox", { name: "Department", exact: true }).selectOption("electronics");
  await page.getByLabel("Max advertised price (R)").fill("3000");
  await scan();
  await page.goto(path("/products/travelling-trolley-set/"));
  await scan();
  await page.getByRole("link", { name: "Enquire about this product" }).click();
  await expect(page.getByRole("heading", { name: "Contact SmartBuy" })).toBeVisible();
  await page.getByRole("radio", { name: /Mia/ }).check();
  await scan();
  await page.setViewportSize({ width: 375, height: 844 });
  await page.getByRole("button", { name: "Open departments" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await scan();
});
