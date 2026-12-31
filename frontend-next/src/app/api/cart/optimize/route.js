import {
  cartOriginCheck,
  invalidCartData,
  proxyCartRequest,
} from "@/lib/server/cart-proxy";
import { readJsonObject } from "@/lib/server/auth-proxy";

export async function POST(request) {
  const originCheck = cartOriginCheck(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const parsedRequest = await readJsonObject(request);
  if (parsedRequest.response) {
    return parsedRequest.response;
  }

  const { budgetMinor, preferences } = parsedRequest.body;
  const details = [];
  if (
    !Number.isSafeInteger(budgetMinor) ||
    budgetMinor <= 0
  ) {
    details.push({
      field: "body.budgetMinor",
      message: "Budget must be a positive safe integer in minor currency units.",
    });
  }
  if (
    preferences !== undefined &&
    (!Array.isArray(preferences) ||
      preferences.length > 20 ||
      preferences.some(
        (preference) =>
          typeof preference !== "string" || preference.trim().length > 50,
      ))
  ) {
    details.push({
      field: "body.preferences",
      message: "Preferences must contain at most 20 strings of up to 50 characters.",
    });
  }
  if (details.length > 0) {
    return invalidCartData(details);
  }

  const body = { budgetMinor };
  if (Array.isArray(preferences)) {
    body.preferences = preferences.map((preference) => preference.trim());
  }

  return proxyCartRequest("/api/cart/optimize", {
    method: "POST",
    body,
    origin: originCheck.origin,
  });
}
