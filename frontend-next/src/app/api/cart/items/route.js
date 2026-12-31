import {
  cartOriginCheck,
  invalidCartData,
  proxyCartRequest,
} from "@/lib/server/cart-proxy";
import {
  jsonResponse,
  readJsonObject,
} from "@/lib/server/auth-proxy";

export async function POST(request) {
  const originCheck = cartOriginCheck(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const parsedRequest = await readJsonObject(request);
  if (parsedRequest.response) {
    return parsedRequest.response;
  }

  const productId =
    typeof parsedRequest.body.productId === "string"
      ? parsedRequest.body.productId.trim()
      : "";
  const quantity =
    parsedRequest.body.quantity === undefined
      ? 1
      : parsedRequest.body.quantity;
  const details = [];

  if (!productId) {
    details.push({
      field: "body.productId",
      message: "Product ID is required.",
    });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    details.push({
      field: "body.quantity",
      message: "Quantity must be an integer between 1 and 10.",
    });
  }
  if (details.length > 0) {
    return invalidCartData(details);
  }

  return proxyCartRequest("/api/cart/items", {
    method: "POST",
    body: { productId, quantity },
    origin: originCheck.origin,
  });
}
