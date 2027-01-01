const assert = require("node:assert/strict");
const test = require("node:test");

const { searchProducts } = require("../src/providers/MockProvider");

test("searches across multiple requested product types despite one AI category", async () => {
  const products = await searchProducts({
    query:
      "keyboard, monitor, ergonomic chair, desk, mouse, and CPU within the 80,000 INR budget",
    category: "computer accessories",
  });

  assert.deepEqual(
    [...new Set(products.map((product) => product.category))].sort(),
    [
      "computer mouse",
      "desk",
      "desktop computer",
      "keyboard",
      "monitor",
      "office chair",
    ],
  );
  assert.equal(products.length, 12);

  const cheapestBundleMinor = [
    "computer mouse",
    "desk",
    "desktop computer",
    "keyboard",
    "monitor",
    "office chair",
  ].reduce((total, category) => {
    const categoryPrices = products
      .filter((product) => product.category === category)
      .map((product) => product.priceMinor);

    return total + Math.min(...categoryPrices);
  }, 0);

  assert(cheapestBundleMinor <= 80_000 * 100);
});

test("maps single-item aliases to their matching product categories", async () => {
  const products = await searchProducts({
    query: "ergonomic chair",
    category: "electronics",
  });

  assert.equal(products.length, 40);
  assert(products.every((product) => product.category === "office chair"));
});

test("does not confuse a desk with a desktop computer", async () => {
  const products = await searchProducts({ query: "desk" });

  assert.equal(products.length, 40);
  assert(products.every((product) => product.category === "desk"));
});

test("keeps multi-category context for follow-up searches", async () => {
  const products = await searchProducts({
    query: "show cheaper options",
    category: "keyboard, monitor, office chair, desk, computer mouse, desktop computer",
  });

  assert.equal(products.length, 12);
  assert.equal(new Set(products.map((product) => product.category)).size, 6);
});

test("applies brand filters before limiting multi-item candidates", async () => {
  const products = await searchProducts({
    query: "keyboard, monitor, ergonomic chair, desk, mouse, and CPU",
    category: "computer accessories",
    brand: "Vanta",
  });

  assert.equal(new Set(products.map((product) => product.category)).size, 4);
  assert(products.every((product) => product.brand === "Vanta"));
});
