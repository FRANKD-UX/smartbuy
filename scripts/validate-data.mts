import assert from "node:assert/strict";
import { statSync } from "node:fs";
import catalogue from "../data/catalogue.json" with { type: "json" };
import business from "../data/business.json" with { type: "json" };
import { campaignImages, comboCampaigns, seasonalCampaigns } from "../lib/campaign.ts";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const amount = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value > 0;
const date = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value).toISOString().slice(0, 10) === value;

function identifiers(values: string[], label: string) {
  assert.equal(new Set(values).size, values.length, `Duplicate ${label}`);
  assert(values.every(value => slugPattern.test(value)), `Invalid ${label}`);
}
const assets = new Set<string>();
function media(path: string) {
  assert(/^assets\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.webp$/.test(path), `Invalid asset path: ${path}`);
  assert(statSync(new URL(`../public/${path}`, import.meta.url)).isFile(), `Missing image: ${path}`);
  assets.add(path);
}

assert.equal(catalogue.schemaVersion, 1);
assert(date(catalogue.capturedOn) && catalogue.disclaimer.trim());
identifiers(catalogue.departments.map(item => item.id), "department ID");
identifiers(catalogue.products.map(item => item.id), "product ID");
identifiers(catalogue.products.map(item => item.slug), "product slug");
for (const department of catalogue.departments) {
  assert(department.name.trim());
  media(department.illustrativeImage);
}
let optionCount = 0;
for (const product of catalogue.products) {
  const { price } = product;
  assert(product.name.trim() && typeof product.featured === "boolean" && typeof product.isCombo === "boolean", product.id);
  assert(catalogue.departments.some(department => department.id === product.departmentId && !department.virtual), product.id);
  assert(["advertised", "from", "bulk", "bulk-from", "enquire"].includes(price.type), product.id);
  assert(price.type === "enquire" ? price.amount === null : amount(price.amount), product.id);
  assert(price.currency === "ZAR" && price.status === "historical-advertisement" && price.availability === "unverified" && date(price.offerDate), product.id);
  assert([1, 2].includes(product.source.batch) && product.source.type === "user-supplied-smartbuy-tiktok-screenshot", product.id);
  assert(product.media.alt.trim(), product.id);
  if (product.media.type === "ai-illustration") {
    assert(product.media.src, product.id);
    media(product.media.src);
  } else {
    assert(product.media.type === "pending" && product.media.src === null, product.id);
  }
  if (product.options) {
    identifiers(product.options.map(option => option.id), `option ID for ${product.id}`);
    assert(product.options.every(option => option.label.trim() && amount(option.advertisedAmount)), product.id);
    assert(price.type === "advertised" && product.options.some(option => option.advertisedAmount === price.amount), product.id);
    optionCount += product.options.length;
  }
  if (product.id === "travelling-trolley-set") {
    assert.deepEqual(product.options?.map(option => [option.id, option.advertisedAmount]), [["small", 250], ["medium", 350], ["large", 450], ["set", 920]]);
    assert.equal(product.options?.find(option => option.id === "set")?.advertisedAmount, price.amount);
  }
}
for (const image of campaignImages) media(image);
for (const campaign of seasonalCampaigns) {
  assert(date(campaign.startsOn) && date(campaign.endsBefore) && campaign.startsOn < campaign.endsBefore);
}
for (const combo of comboCampaigns) {
  assert(catalogue.products.some(product => product.id === combo.id && product.isCombo), combo.id);
  media(combo.image);
}
assert(business.name.trim() && business.address.trim() && business.delivery.trim() && business.layBy.trim());
assert.equal(business.hours, null);
assert.equal(new URL(business.social.tiktok).origin, "https://www.tiktok.com");
assert.equal(new Set(business.contacts.map(contact => contact.whatsapp)).size, business.contacts.length);
for (const contact of business.contacts) {
  assert(contact.name.trim() && /^27\d{9}$/.test(contact.whatsapp));
  assert.equal("27" + contact.display.replace(/\s/g, "").slice(1), contact.whatsapp);
}
console.log(`Validated ${catalogue.products.length} products, ${catalogue.departments.length} departments, ${optionCount} options, ${assets.size} referenced images and ${business.contacts.length} contacts.`);
