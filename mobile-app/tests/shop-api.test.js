import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, apiRequest } from "../src/services/api.js";
import {
  addCartItem,
  approveCart,
  getCurrentUser,
  login,
  optimizeCart,
  sendConversationMessage,
  searchProducts,
  updateCartItem,
} from "../src/services/shop-api.js";
import { formatMinorAmount, parseBudgetMinor } from "../src/utils/format.js";

process.env.EXPO_PUBLIC_API_BASE_URL = "http://127.0.0.1:3000";
process.env.EXPO_PUBLIC_REQUEST_ORIGIN = "http://127.0.0.1:3000";

function mockFetch(t, handler) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = handler;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("budget parsing and price formatting use INR minor units", () => {
  assert.equal(parseBudgetMinor("15000.5"), 1500050);
  assert.equal(parseBudgetMinor("0"), null);
  assert.equal(parseBudgetMinor("12.345"), null);
  assert.match(formatMinorAmount(500000), /5,000/);
});

test("product search uses the existing query contract and accepts optional fields", async (t) => {
  let requestUrl;
  mockFetch(t, async (url) => {
    requestUrl = url;
    return jsonResponse({
      success: true,
      data: [{ id: "p-1", name: "Sample product" }],
      notice: "Sample catalog",
    });
  });

  const result = await searchProducts("sample product");
  assert.equal(new URL(requestUrl).pathname, "/api/products/search");
  assert.equal(new URL(requestUrl).searchParams.get("query"), "sample product");
  assert.equal(result.products[0].name, "Sample product");
  assert.equal(result.notice, "Sample catalog");
});

test("state-changing requests include the configured origin and cookie credentials", async (t) => {
  let requestOptions;
  mockFetch(t, async (_url, options) => {
    requestOptions = options;
    return jsonResponse({
      success: true,
      data: { user: { id: "u-1", email: "u@example.com" } },
    });
  });

  const user = await login({
    email: "u@example.com",
    password: "example",
  });

  assert.equal(requestOptions.credentials, "include");
  assert.equal(requestOptions.headers.Origin, "http://127.0.0.1:3000");
  assert.equal(requestOptions.headers["Content-Type"], "application/json");
  assert.equal(user.id, "u-1");
});

test("structured upstream errors keep their status and code", async (t) => {
  mockFetch(t, async () =>
    jsonResponse(
      { success: false, code: "UNAUTHORIZED", message: "Authentication required." },
      401,
    ),
  );

  await assert.rejects(getCurrentUser(), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 401);
    assert.equal(error.code, "UNAUTHORIZED");
    return true;
  });
});

test("adding a cart item maps the API data object to the returned cart", async (t) => {
  const cart = { status: "DRAFT", budgetMinor: 0, items: [] };
  let requestBody;
  mockFetch(t, async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return jsonResponse({ success: true, data: cart });
  });

  assert.deepEqual(await addCartItem("mock-laptop-001"), cart);
  assert.deepEqual(requestBody, { productId: "mock-laptop-001", quantity: 1 });
});

test("cart updates, optimization, and approval use the existing paths and payloads", async (t) => {
  const requests = [];
  const cart = { status: "DRAFT", budgetMinor: 1250000, items: [] };
  mockFetch(t, async (url, options) => {
    requests.push({
      path: new URL(url).pathname,
      method: options.method,
      body: options.body ? JSON.parse(options.body) : undefined,
    });
    return jsonResponse({ success: true, cart });
  });

  await updateCartItem("mock-laptop-001", 2);
  await optimizeCart(1250000);
  await approveCart();

  assert.deepEqual(requests, [
    { path: "/api/cart/mock-laptop-001", method: "PATCH", body: { quantity: 2 } },
    { path: "/api/cart/optimize", method: "POST", body: { budgetMinor: 1250000 } },
    { path: "/api/cart/approve", method: "PATCH", body: {} },
  ]);
});

test("chat sends the existing message payload and accepts returned recommendations", async (t) => {
  let request;
  mockFetch(t, async (url, options) => {
    request = {
      path: new URL(url).pathname,
      body: JSON.parse(options.body),
    };
    return jsonResponse({
      success: true,
      data: {
        reply: "Here are some options.",
        intent: "shopping",
        products: [{ id: "p-1", name: "Sample" }],
        conversation: { _id: "c-1", messages: [] },
      },
    });
  });

  const result = await sendConversationMessage("c-1", "Find a sample");
  assert.deepEqual(request, {
    path: "/api/conversations/c-1/messages",
    body: { message: "Find a sample" },
  });
  assert.equal(result.products[0].id, "p-1");
});

test("network failures return an explicit service error", async (t) => {
  mockFetch(t, async () => {
    throw new TypeError("network unavailable");
  });

  await assert.rejects(apiRequest("/api/products/search?query=test"), (error) => {
    assert.equal(error.code, "API_UNAVAILABLE");
    assert.equal(error.status, null);
    return true;
  });
});
