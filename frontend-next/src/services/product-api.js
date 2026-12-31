export class ProductApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "ProductApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function createResponseError(response, body) {
  return new ProductApiError({
    status: response.status,
    code: typeof body?.code === "string" ? body.code : "PRODUCT_REQUEST_FAILED",
    message:
      typeof body?.message === "string"
        ? body.message
        : "Product search could not be completed.",
    details: body?.details,
  });
}

export function isProduct(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string"
  );
}

export async function searchProducts({ query, category } = {}) {
  const searchParams = new URLSearchParams();
  if (typeof query === "string" && query.trim()) {
    searchParams.set("query", query.trim());
  }
  if (typeof category === "string" && category.trim()) {
    searchParams.set("category", category.trim());
  }

  let response;
  try {
    response = await fetch(`/api/products/search?${searchParams.toString()}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ProductApiError({
      status: null,
      code: "PRODUCT_SERVICE_UNAVAILABLE",
      message: "ShopPilot could not reach product search. Try again.",
    });
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ProductApiError({
      status: 502,
      code: "INVALID_PRODUCT_RESPONSE",
      message: "Product search returned an invalid response.",
    });
  }

  if (!response.ok || body?.success !== true) {
    throw createResponseError(response, body);
  }
  if (!Array.isArray(body.data) || body.data.some((product) => !isProduct(product))) {
    throw new ProductApiError({
      status: 502,
      code: "INVALID_PRODUCT_RESPONSE",
      message: "Product search returned invalid product data.",
    });
  }

  return {
    products: body.data,
    notice: typeof body.notice === "string" ? body.notice : "",
  };
}
