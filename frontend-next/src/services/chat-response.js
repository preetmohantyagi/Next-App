import { isProduct } from "./product-api.js";

export function attachResponseMetadata(messages, result) {
  const nextMessages = [...messages];
  const assistantIndex = nextMessages.reduce(
    (lastIndex, message, index) =>
      message.role === "assistant" ? index : lastIndex,
    -1,
  );
  if (assistantIndex < 0) {
    return nextMessages;
  }

  const products = Array.isArray(result.products)
    ? result.products.filter(isProduct)
    : undefined;
  nextMessages[assistantIndex] = {
    ...nextMessages[assistantIndex],
    intent: typeof result.intent === "string" ? result.intent : undefined,
    requiresClarification: result.requiresClarification === true,
    trace: Array.isArray(result.trace)
      ? result.trace
      : nextMessages[assistantIndex].trace,
    products,
    showProductEmptyState:
      Array.isArray(products) &&
      products.length === 0 &&
      ["shopping", "product_comparison"].includes(result.intent) &&
      result.requiresClarification !== true,
  };
  return nextMessages;
}
