import {
  cartOriginCheck,
  invalidCartData,
  proxyCartRequest,
} from "@/lib/server/cart-proxy";
import { readJsonObject } from "@/lib/server/auth-proxy";

function validProductId(productId) {
  return (
    typeof productId === "string" &&
    productId.trim().length > 0 &&
    !productId.includes("/")
  );
}

export async function PATCH(request, { params }) {
  const originCheck = cartOriginCheck(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const { productId } = await params;
  if (!validProductId(productId)) {
    return invalidCartData([
      {
        field: "params.productId",
        message: "Product ID is invalid.",
      },
    ]);
  }

  const parsedRequest = await readJsonObject(request);
  if (parsedRequest.response) {
    return parsedRequest.response;
  }

  const { quantity } = parsedRequest.body;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return invalidCartData([
      {
        field: "body.quantity",
        message: "Quantity must be an integer between 1 and 10.",
      },
    ]);
  }

  return proxyCartRequest(
    `/api/cart/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      body: { quantity },
      origin: originCheck.origin,
    },
  );
}

export async function DELETE(request, { params }) {
  const originCheck = cartOriginCheck(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const { productId } = await params;
  if (!validProductId(productId)) {
    return invalidCartData([
      {
        field: "params.productId",
        message: "Product ID is invalid.",
      },
    ]);
  }

  return proxyCartRequest(
    `/api/cart/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
      origin: originCheck.origin,
    },
  );
}
