import assert from "node:assert/strict";
import test from "node:test";
import {
  CartApiError,
  addCartItem,
  approveCart,
  clearCart,
  getCart,
  getCartSummary,
  optimizeCart,
  removeCartItem,
  updateCartItem,
} from "../src/services/cart-api.js";
import { parseBudgetMinor } from "../src/components/cart/cart-format.js";

const originalFetch = globalThis.fetch;

function setFetch(mockFetch) {
  globalThis.fetch = mockFetch;
}

function cart({ items = [], status = "DRAFT", budgetMinor = 0 } = {}) {
  return {
    _id: "cart-1",
    status,
    budgetMinor,
    items,
  };
}

function item(overrides = {}) {
  return {
    productId: "mock-product-1",
    name: "Sample product",
    image: "",
    retailer: "Mock Store",
    priceMinor: 125000,
    quantity: 1,
    ...overrides,
  };
}

function response(body, status = 200) {
  return Response.json(body, { status });
}

test("get cart and summary handle missing and populated draft carts", async () => {
  const calls = [];
  setFetch(async (url, options) => {
    calls.push({ url, options });
    if (url === "/api/cart") {
      return response({ success: true, data: cart({ items: [item()] }) });
    }
    return response({
      success: true,
      data: {
        itemCount: 1,
        totalMinor: 125000,
        budgetMinor: 200000,
        remainingMinor: 75000,
      },
    });
  });

  try {
    assert.equal((await getCart()).items.length, 1);
    assert.deepEqual(await getCartSummary(), {
      itemCount: 1,
      totalMinor: 125000,
      budgetMinor: 200000,
      remainingMinor: 75000,
    });
    assert.equal(calls[0].options.cache, "no-store");

    setFetch(async (url) =>
      url === "/api/cart"
        ? response({ success: true, data: null })
        : response({
            success: true,
            data: {
              itemCount: 0,
              totalMinor: 0,
              budgetMinor: 0,
              remainingMinor: 0,
            },
          }),
    );
    assert.equal(await getCart(), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("item mutations use the backend methods, paths, and payloads", async () => {
  const calls = [];
  let currentCart = cart({ items: [item()] });
  setFetch(async (url, options) => {
    calls.push({ url, options });
    if (url === "/api/cart/items") {
      currentCart = cart({ items: [item({ quantity: 2 })] });
      return response({ success: true, message: "Product added to cart", data: currentCart });
    }
    if (url === "/api/cart/mock-product-1" && options.method === "PATCH") {
      currentCart = cart({ items: [item({ quantity: 3 })] });
      return response({ success: true, cart: currentCart });
    }
    if (url === "/api/cart/mock-product-1") {
      currentCart = cart();
      return response({ success: true, message: "Item removed successfully.", cart: currentCart });
    }
    currentCart = cart();
    return response({ success: true, message: "Cart cleared successfully.", cart: currentCart });
  });

  try {
    assert.equal((await addCartItem({ productId: "mock-product-1" })).items[0].quantity, 2);
    assert.equal((await updateCartItem("mock-product-1", 3)).items[0].quantity, 3);
    assert.equal((await removeCartItem("mock-product-1")).items.length, 0);
    assert.equal((await clearCart()).items.length, 0);
    assert.deepEqual(
      calls.map(({ url, options }) => [url, options.method]),
      [
        ["/api/cart/items", "POST"],
        ["/api/cart/mock-product-1", "PATCH"],
        ["/api/cart/mock-product-1", "DELETE"],
        ["/api/cart/clear", "DELETE"],
      ],
    );
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      productId: "mock-product-1",
      quantity: 1,
    });
    assert.deepEqual(JSON.parse(calls[1].options.body), { quantity: 3 });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("optimization applies budgetMinor and approval prevents a second approval", async () => {
  const calls = [];
  let approved = false;
  setFetch(async (url, options) => {
    calls.push({ url, options });
    if (url === "/api/cart/optimize") {
      const requestBody = JSON.parse(options.body);
      return response({
        success: true,
        cart: cart({
          items: [item({ quantity: 2 })],
          budgetMinor: requestBody.budgetMinor,
        }),
      });
    }
    if (approved) {
      return response(
        {
          success: false,
          code: "CART_NOT_FOUND",
          message: "No draft cart found.",
        },
        404,
      );
    }
    approved = true;
    return response({
      success: true,
      message: "Cart approved successfully.",
      cart: cart({ items: [item()], status: "APPROVED" }),
    });
  });

  try {
    const optimized = await optimizeCart({ budgetMinor: 1000000 });
    assert.equal(optimized.budgetMinor, 1000000);
    assert.equal(calls[0].url, "/api/cart/optimize");
    assert.deepEqual(JSON.parse(calls[0].options.body), {
      budgetMinor: 1000000,
    });
    assert.equal((await approveCart()).status, "APPROVED");
    await assert.rejects(approveCart(), (error) => {
      assert.equal(error.status, 404);
      assert.equal(error.code, "CART_NOT_FOUND");
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("cart API reports structured errors, network failures, and INR paise conversion", async () => {
  setFetch(async () =>
    response(
      {
        success: false,
        code: "EMPTY_CART",
        message: "Cannot approve an empty cart.",
      },
      400,
    ),
  );
  try {
    await assert.rejects(approveCart(), (error) => {
      assert.ok(error instanceof CartApiError);
      assert.equal(error.status, 400);
      assert.equal(error.code, "EMPTY_CART");
      return true;
    });

    setFetch(async () =>
      response(
        {
          success: false,
          code: "INVALID_TOKEN",
          message: "Invalid or expired token",
        },
        401,
      ),
    );
    await assert.rejects(getCart(), (error) => {
      assert.equal(error.status, 401);
      assert.equal(error.code, "INVALID_TOKEN");
      return true;
    });

    setFetch(async () => {
      throw new Error("offline");
    });
    await assert.rejects(getCart(), (error) => {
      assert.equal(error.status, null);
      assert.equal(error.code, "CART_SERVICE_UNAVAILABLE");
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(parseBudgetMinor("120.5"), 12050);
  assert.equal(parseBudgetMinor("120.55"), 12055);
  assert.equal(parseBudgetMinor("0"), null);
  assert.equal(parseBudgetMinor("12.555"), null);
});
