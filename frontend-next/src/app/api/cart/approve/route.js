import {
  cartOriginCheck,
  proxyCartRequest,
} from "@/lib/server/cart-proxy";

export async function PATCH(request) {
  const originCheck = cartOriginCheck(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  return proxyCartRequest("/api/cart/approve", {
    method: "PATCH",
    origin: originCheck.origin,
  });
}
