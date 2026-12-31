export const CART_UPDATED_EVENT = "shoppilot:cart-updated";

export class CartApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "CartApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function isCartItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    Number.isSafeInteger(item.priceMinor) &&
    item.priceMinor >= 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= 10
  );
}

function isCart(cart) {
  return (
    cart !== null &&
    typeof cart === "object" &&
    !Array.isArray(cart) &&
    Array.isArray(cart.items) &&
    cart.items.every(isCartItem) &&
    Number.isSafeInteger(cart.budgetMinor) &&
    cart.budgetMinor >= 0 &&
    ["DRAFT", "APPROVED"].includes(cart.status)
  );
}

function invalidResponse(message) {
  return new CartApiError({
    status: 502,
    code: "INVALID_CART_RESPONSE",
    message,
  });
}

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new CartApiError({
      status: null,
      code: "CART_SERVICE_UNAVAILABLE",
      message: "ShopPilot could not reach your cart. Try again.",
    });
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw invalidResponse("The cart service returned an invalid response.");
  }

  if (!response.ok || result?.success !== true) {
    throw new CartApiError({
      status: response.status,
      code:
        typeof result?.code === "string" ? result.code : "CART_REQUEST_FAILED",
      message:
        typeof result?.message === "string"
          ? result.message
          : "The cart request could not be completed.",
      details: result?.details,
    });
  }

  return result;
}

function readCart(value) {
  if (!isCart(value)) {
    throw invalidResponse("The cart service returned invalid cart data.");
  }
  return value;
}

function dispatchCartUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}

async function mutateCart(path, options, responseKey = "cart") {
  const result = await request(path, options);
  const cart = readCart(result[responseKey]);
  dispatchCartUpdated();
  return cart;
}

export async function getCart() {
  const result = await request("/api/cart");
  if (result.data === null) {
    return null;
  }
  return readCart(result.data);
}

export async function getCartSummary() {
  const result = await request("/api/cart/summary");
  const summary = result.data;
  if (
    !summary ||
    !Number.isSafeInteger(summary.itemCount) ||
    summary.itemCount < 0 ||
    !Number.isSafeInteger(summary.totalMinor) ||
    summary.totalMinor < 0 ||
    !Number.isSafeInteger(summary.budgetMinor) ||
    summary.budgetMinor < 0 ||
    !Number.isSafeInteger(summary.remainingMinor)
  ) {
    throw invalidResponse("The cart service returned an invalid summary.");
  }
  return summary;
}

export function addCartItem({ productId, quantity = 1 }) {
  return mutateCart(
    "/api/cart/items",
    {
      method: "POST",
      body: { productId, quantity },
    },
    "data",
  );
}

export function updateCartItem(productId, quantity) {
  return mutateCart(`/api/cart/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    body: { quantity },
  });
}

export function removeCartItem(productId) {
  return mutateCart(`/api/cart/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
}

export function clearCart() {
  return mutateCart("/api/cart/clear", { method: "DELETE" });
}

export function optimizeCart({ budgetMinor, preferences }) {
  const body = { budgetMinor };
  if (Array.isArray(preferences)) {
    body.preferences = preferences;
  }
  return mutateCart("/api/cart/optimize", { method: "POST", body });
}

export function approveCart() {
  return mutateCart("/api/cart/approve", { method: "PATCH" });
}
