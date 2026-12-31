import { proxyCartRequest } from "@/lib/server/cart-proxy";

export async function GET() {
  return proxyCartRequest("/api/cart/summary");
}
