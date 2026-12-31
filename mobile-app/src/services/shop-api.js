import { apiRequest, ApiError } from "./api.js";
import { isCart, isProduct, isPublicUser } from "../utils/format.js";

function invalidResponse(message) {
  return new ApiError({
    status: 502,
    code: "INVALID_API_RESPONSE",
    message,
  });
}

function requireSuccess(body) {
  if (!body || body.success !== true) {
    throw invalidResponse("ShopPilot returned an invalid response.");
  }
  return body.data;
}

export async function getCurrentUser() {
  const data = requireSuccess(await apiRequest("/api/auth/me"));
  if (!isPublicUser(data?.user)) {
    throw invalidResponse("ShopPilot returned invalid account information.");
  }
  return data.user;
}

export async function login({ email, password }) {
  const data = requireSuccess(
    await apiRequest("/api/auth/login", {
      method: "POST",
      body: { email, password },
    }),
  );
  if (!isPublicUser(data?.user)) {
    throw invalidResponse("ShopPilot returned invalid login information.");
  }
  return data.user;
}

export async function register({ name, email, password }) {
  return requireSuccess(
    await apiRequest("/api/auth/register", {
      method: "POST",
      body: { name, email, password },
    }),
  );
}

export async function logout() {
  return requireSuccess(
    await apiRequest("/api/auth/logout", { method: "POST", body: {} }),
  );
}

export async function searchProducts(query) {
  const params = new URLSearchParams({ query: query.trim() });
  const body = await apiRequest(`/api/products/search?${params.toString()}`);
  if (
    body?.success !== true ||
    !Array.isArray(body.data) ||
    body.data.some((product) => !isProduct(product))
  ) {
    throw invalidResponse("ShopPilot returned invalid product results.");
  }
  return {
    products: body.data,
    notice: typeof body.notice === "string" ? body.notice : "",
  };
}

export async function getCart() {
  const cart = requireSuccess(await apiRequest("/api/cart"));
  if (cart === null) {
    return null;
  }
  if (!isCart(cart)) {
    throw invalidResponse("ShopPilot returned invalid cart data.");
  }
  return cart;
}

export async function getCartSummary() {
  const summary = requireSuccess(await apiRequest("/api/cart/summary"));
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
    throw invalidResponse("ShopPilot returned invalid cart totals.");
  }
  return summary;
}

function readCartMutation(body) {
  const cart = body?.cart || body?.data;
  if (!isCart(cart)) {
    throw invalidResponse("ShopPilot returned invalid cart data.");
  }
  return cart;
}

export async function addCartItem(productId, quantity = 1) {
  return readCartMutation(
    await apiRequest("/api/cart/items", {
      method: "POST",
      body: { productId, quantity },
    }),
  );
}

export async function updateCartItem(productId, quantity) {
  return readCartMutation(
    await apiRequest(`/api/cart/${encodeURIComponent(productId)}`, {
      method: "PATCH",
      body: { quantity },
    }),
  );
}

export async function removeCartItem(productId) {
  return readCartMutation(
    await apiRequest(`/api/cart/${encodeURIComponent(productId)}`, {
      method: "DELETE",
    }),
  );
}

export async function clearCart() {
  return readCartMutation(
    await apiRequest("/api/cart/clear", { method: "DELETE" }),
  );
}

export async function optimizeCart(budgetMinor) {
  return readCartMutation(
    await apiRequest("/api/cart/optimize", {
      method: "POST",
      body: { budgetMinor },
    }),
  );
}

export async function approveCart() {
  return readCartMutation(
    await apiRequest("/api/cart/approve", { method: "PATCH", body: {} }),
  );
}

export async function listConversations() {
  const conversations = requireSuccess(await apiRequest("/api/conversations"));
  if (
    !Array.isArray(conversations) ||
    conversations.some(
      (item) =>
        !item || typeof item._id !== "string" || typeof item.title !== "string",
    )
  ) {
    throw invalidResponse("ShopPilot returned invalid conversation history.");
  }
  return conversations;
}

export async function createConversation() {
  const conversation = requireSuccess(
    await apiRequest("/api/conversations", {
      method: "POST",
      body: {},
    }),
  );
  if (!conversation || typeof conversation._id !== "string") {
    throw invalidResponse("ShopPilot could not create a conversation.");
  }
  return conversation;
}

export async function getConversation(id) {
  const conversation = requireSuccess(
    await apiRequest(`/api/conversations/${encodeURIComponent(id)}`),
  );
  if (!conversation || !Array.isArray(conversation.messages)) {
    throw invalidResponse("ShopPilot returned invalid conversation messages.");
  }
  return conversation;
}

export async function sendConversationMessage(id, message) {
  const result = requireSuccess(
    await apiRequest(`/api/conversations/${encodeURIComponent(id)}/messages`, {
      method: "POST",
      body: { message },
    }),
  );
  if (
    !result ||
    typeof result.reply !== "string" ||
    !result.conversation ||
    !Array.isArray(result.conversation.messages)
  ) {
    throw invalidResponse("ShopPilot returned an invalid AI response.");
  }
  return result;
}
