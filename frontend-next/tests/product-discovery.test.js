import assert from "node:assert/strict";
import test from "node:test";
import { attachResponseMetadata } from "../src/services/chat-response.js";
import {
  ProductApiError,
  searchProducts,
} from "../src/services/product-api.js";

const originalFetch = globalThis.fetch;

function setFetch(mockFetch) {
  globalThis.fetch = mockFetch;
}

test("product search returns confirmed product data and uses same-origin no-store", async () => {
  let requestUrl;
  let requestOptions;
  setFetch(async (url, options) => {
    requestUrl = url;
    requestOptions = options;
    return Response.json({
      success: true,
      count: 1,
      data: [{ id: "p-1", name: "Sample product" }],
      notice: "Sample response notice.",
    });
  });

  try {
    const products = await searchProducts({ query: "  sample product  " });
    assert.deepEqual(products, {
      products: [{ id: "p-1", name: "Sample product" }],
      notice: "Sample response notice.",
    });
    assert.equal(requestUrl, "/api/products/search?query=sample+product");
    assert.equal(requestOptions.cache, "no-store");
    assert.equal(requestOptions.credentials, "same-origin");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("product search preserves an empty results response", async () => {
  setFetch(async () =>
    Response.json({ success: true, count: 0, data: [] }),
  );

  try {
    assert.deepEqual(await searchProducts({ query: "missing" }), {
      products: [],
      notice: "",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("product search exposes structured API errors and network failures", async () => {
  setFetch(async () =>
    Response.json(
      { success: false, code: "CATALOG_UNAVAILABLE", message: "Unavailable" },
      { status: 503 },
    ),
  );
  try {
    await assert.rejects(searchProducts({ query: "sample" }), (error) => {
      assert.ok(error instanceof ProductApiError);
      assert.equal(error.status, 503);
      assert.equal(error.code, "CATALOG_UNAVAILABLE");
      assert.equal(error.message, "Unavailable");
      return true;
    });

    setFetch(async () => {
      throw new Error("offline");
    });
    await assert.rejects(searchProducts({ query: "sample" }), (error) => {
      assert.equal(error.code, "PRODUCT_SERVICE_UNAVAILABLE");
      assert.equal(error.status, null);
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("chat response metadata attaches recommendations but does not persist them", () => {
  const messages = [
    { id: "assistant-1", role: "assistant", content: "Try this." },
  ];
  const product = { id: "p-1", name: "Sample product" };
  const withProducts = attachResponseMetadata(messages, {
    intent: "shopping",
    products: [product, { id: "invalid" }],
  });

  assert.deepEqual(withProducts[0].products, [product]);
  assert.equal(messages[0].products, undefined);
  assert.equal(withProducts[0].showProductEmptyState, false);

  const withoutProducts = attachResponseMetadata(messages, {
    intent: "shopping",
    products: [],
  });
  assert.deepEqual(withoutProducts[0].products, []);
  assert.equal(withoutProducts[0].showProductEmptyState, true);

  const invalidRecommendations = attachResponseMetadata(messages, {
    intent: "shopping",
    products: [{ id: "missing-name" }],
  });
  assert.equal(invalidRecommendations[0].showProductEmptyState, true);
});
