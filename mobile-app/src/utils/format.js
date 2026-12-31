export function formatMinorAmount(amountMinor, currency = "INR") {
  if (!Number.isFinite(amountMinor)) {
    return "Price unavailable";
  }
  if (typeof currency === "string" && /^[A-Z]{3}$/.test(currency)) {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
      }).format(amountMinor / 100);
    } catch {
      return `${(amountMinor / 100).toLocaleString("en-IN")} ${currency}`;
    }
  }
  return (amountMinor / 100).toLocaleString("en-IN");
}

export function parseBudgetMinor(value) {
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }

  const [wholePart, fractionPart = ""] = trimmed.split(".");
  const amountMinor =
    Number(wholePart) * 100 + Number(fractionPart.padEnd(2, "0"));
  return Number.isSafeInteger(amountMinor) && amountMinor > 0
    ? amountMinor
    : null;
}

export function isPublicUser(user) {
  return (
    user !== null &&
    typeof user === "object" &&
    typeof user.id === "string" &&
    typeof user.email === "string"
  );
}

export function isProduct(product) {
  return (
    product !== null &&
    typeof product === "object" &&
    !Array.isArray(product) &&
    typeof product.id === "string" &&
    typeof product.name === "string"
  );
}

export function isCartItem(item) {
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

export function isCart(cart) {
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
