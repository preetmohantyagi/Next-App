export function productImageUrl(image) {
  if (typeof image !== "string" || !image.trim()) {
    return null;
  }

  try {
    const url = new URL(image);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}
