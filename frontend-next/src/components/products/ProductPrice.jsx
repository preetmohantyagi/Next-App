function formatPrice(priceMinor, currency) {
  if (!Number.isFinite(priceMinor)) {
    return null;
  }

  const amount = priceMinor / 100;
  if (typeof currency === "string" && /^[A-Z]{3}$/.test(currency)) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
      }).format(amount);
    } catch {
      return `${amount.toLocaleString()} ${currency}`;
    }
  }

  return amount.toLocaleString();
}

export function ProductPrice({ product, className = "" }) {
  const formattedPrice = formatPrice(product.priceMinor, product.currency);

  return (
    <p className={`font-semibold text-text-primary ${className}`}>
      {formattedPrice ?? "Price unavailable"}
    </p>
  );
}
