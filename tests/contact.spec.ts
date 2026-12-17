import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";
import business from "../data/business.json" with { type: "json" };

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

async function expectIconAlignment(link: Locator, brand?: string) {
  const icon = link.locator(":scope > :is(svg, img)");
  await expect(icon).toBeVisible();
  if (brand) {
    await expect(icon).toHaveAttribute("src", `${base}/assets/brand/${brand}.svg`);
    await expect(icon).toHaveAttribute("alt", "");
    await expect.poll(() => icon.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  } else {
    await expect(icon).toHaveClass(/lucide-phone/);
    await expect(icon).toHaveAttribute("aria-hidden", "true");
  }
  const bounds = (await icon.boundingBox())!;
  const text = link.locator(":scope > span");
  const label = (await text.boundingBox())!;
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(bounds.width).toBe(22);
  expect(bounds.height).toBe(22);
  // Flexbox may round an icon or text centre to a fraction of a CSS pixel.
  expect(label.x - bounds.x - bounds.width).toBeCloseTo(8, 1);
  expect(bounds.y + bounds.height / 2).toBeCloseTo(label.y + label.height / 2, 1);
  await expect.poll(() => text.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  await icon.click({ trial: true });
  await text.click({ trial: true });
}

for (const width of [320, 375, 768, 1440]) {
  test(`sales and footer contact links at ${width}px`, async ({ page, request }, info) => {
    await page.setViewportSize({ width, height: 900 });
    // Keep this contact-link test independent of Google's map renderer.
    await page.route("https://www.google.com/maps?**", route => route.fulfill({ status: 204 }));
    await page.goto(`${base}/contact/`);
    const sales = page.getByRole("region", { name: "Sales contacts" });
    const footer = page.getByRole("contentinfo");
    const salesLinks = sales.getByRole("link");
    await expect(salesLinks).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.evaluate(() => document.fonts.ready);
    for (const contact of business.contacts) {
      const phone = sales.getByRole("link", { name: new RegExp(contact.display) });
      const whatsapp = sales.getByRole("link", { name: `WhatsApp ${contact.name}`, exact: true });
      const footerPhone = footer.getByRole("link", { name: new RegExp(contact.display) });
      await expect(phone).toHaveAttribute("href", `tel:+${contact.whatsapp}`);
      await expect(footerPhone).toHaveAttribute("href", `tel:+${contact.whatsapp}`);
      await expect(whatsapp).toHaveAttribute("href", `https://wa.me/${contact.whatsapp}`);
      await expect(whatsapp).toHaveAttribute("target", "_blank");
      await expectIconAlignment(phone);
      await expectIconAlignment(whatsapp, "whatsapp");
      await expectIconAlignment(footerPhone);
    }
    const [firstPhone, firstWhatsApp, secondPhone, secondWhatsApp] = await Promise.all(
      [0, 1, 2, 3].map(index => salesLinks.nth(index).boundingBox())
    );
    expect(firstPhone!.x).toBe(secondPhone!.x);
    expect(firstWhatsApp!.x).toBe(secondWhatsApp!.x);
    expect(firstWhatsApp!.x).toBeGreaterThan(firstPhone!.x);
    for (const container of [sales, footer]) {
      const tiktok = container.getByRole("link", { name: "SmartBuy on TikTok", exact: true });
      await expect(tiktok).toHaveAttribute("href", business.social.tiktok);
      await expectIconAlignment(tiktok, "tiktok");
    }
    const map = page.getByTitle(`SmartBuy store location — ${business.address}`);
    await expect(map).toHaveAttribute("src", `https://www.google.com/maps?q=${encodeURIComponent(business.address)}&z=16&output=embed`);

    const footerContacts = footer.locator(".contact-link");
    for (const links of [salesLinks, footerContacts]) {
      const first = links.first();
      const initialBackground = await first.evaluate(link => getComputedStyle(link).backgroundColor);
      await first.hover();
      await expect(first).not.toHaveCSS("background-color", initialBackground);
      await page.mouse.move(0, 0);
      await first.focus();
      const count = await links.count();
      for (let index = 1; index < count; index++) {
        await page.keyboard.press("Tab");
        const link = links.nth(index);
        await expect(link).toBeFocused();
        await expect(link).toHaveCSS("outline-style", "solid");
        await expect(link).toHaveCSS("outline-width", "3px");
      }
      await links.last().blur();
    }

    if (width === 375 || width === 1440) {
      for (const brand of ["whatsapp", "tiktok"]) {
        const response = await request.get(`${base}/assets/brand/${brand}.svg`);
        expect(response.ok()).toBe(true);
        expect(response.headers()["content-type"]).toContain("image/svg+xml");
      }
      const scan = await new AxeBuilder({ page }).include("#sales").include(".site-footer")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(scan.violations).toEqual([]);
      await sales.screenshot({ path: info.outputPath(`sales-${width}.png`) });
      await footer.screenshot({ path: info.outputPath(`footer-${width}.png`) });
    }
  });
}

test("clicking brand icons opens their existing destinations", async ({ context, page }) => {
  const contact = business.contacts[0];
  const whatsappUrl = `https://wa.me/${contact.whatsapp}`;
  await context.route(whatsappUrl, route => route.fulfill({ body: "WhatsApp destination" }));
  await context.route(business.social.tiktok, route => route.fulfill({ body: "TikTok destination" }));
  await page.route("https://www.google.com/maps?**", route => route.fulfill({ status: 204 }));
  await page.goto(`${base}/contact/`);
  const sales = page.getByRole("region", { name: "Sales contacts" });

  const [chat] = await Promise.all([
    page.waitForEvent("popup"),
    sales.getByRole("link", { name: `WhatsApp ${contact.name}` }).locator("img").click(),
  ]);
  await expect(chat).toHaveURL(whatsappUrl);
  await chat.close();
  await page.getByRole("contentinfo").getByRole("link", { name: "SmartBuy on TikTok" }).locator("img").click();
  await expect(page).toHaveURL(business.social.tiktok);
});
