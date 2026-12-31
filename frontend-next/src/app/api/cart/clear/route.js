import {
  cartOriginCheck,
  proxyCartRequest,
} from "@/lib/server/cart-proxy";

export async function DELETE(request) {
  const originCheck = cartOriginCheck(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  return proxyCartRequest("/api/cart/clear", {
    method: "DELETE",
    origin: originCheck.origin,
  });
}
