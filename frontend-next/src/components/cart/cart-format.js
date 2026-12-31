const inrFormatter = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "INR",
});

export function formatMinorAmount(amountMinor) {
  if (!Number.isFinite(amountMinor)) {
    return "—";
  }
  return inrFormatter.format(amountMinor / 100);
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
