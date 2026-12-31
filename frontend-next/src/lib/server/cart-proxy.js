import { cookies } from "next/headers";
import {
  ExpressApiError,
  expressApiRequest,
} from "@/lib/server/express-api";
import {
  expireAuthCookie,
  expressErrorResponse,
  jsonResponse,
  validateFrontendOrigin,
} from "@/lib/server/auth-proxy";

export async function proxyCartRequest(
  path,
  { method = "GET", body, origin } = {},
) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return jsonResponse(
      {
        success: false,
        code: "UNAUTHORIZED",
        message: "Authentication required.",
      },
      401,
    );
  }

  const headers = {};
  if (method !== "GET") {
    headers.Origin = origin;
    headers["X-CSRF-Protection"] = "1";
  }

  try {
    const result = await expressApiRequest(path, {
      method,
      body,
      headers,
      cookieHeader: `accessToken=${accessToken}`,
      forwardCookies: true,
      cache: "no-store",
    });
    return jsonResponse(result.data, result.status);
  } catch (error) {
    if (!(error instanceof ExpressApiError)) {
      return jsonResponse(
        {
          success: false,
          code: "CART_PROXY_ERROR",
          message: "Cart request could not be completed.",
        },
        500,
      );
    }

    const response = expressErrorResponse(error);
    if (error.status === 401) {
      expireAuthCookie(response);
    }
    return response;
  }
}

export function cartOriginCheck(request) {
  return validateFrontendOrigin(request);
}

export function invalidCartData(details) {
  return jsonResponse(
    {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid request data.",
      details,
    },
    400,
  );
}
