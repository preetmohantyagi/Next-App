import { cookies } from "next/headers";
import { ExpressApiError, expressApiRequest } from "../../../../lib/server/express-api.js";
import {
  expireAuthCookie,
  expressErrorResponse,
  jsonResponse,
  validateFrontendOrigin,
} from "../../../../lib/server/auth-proxy.js";

export async function POST(request) {
  const originCheck = validateFrontendOrigin(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return jsonResponse(
      {
        success: true,
        data: { message: "No active session." },
      },
      200,
    );
  }

  try {
    const result = await expressApiRequest("/api/auth/logout", {
      method: "POST",
      headers: {
        Origin: originCheck.origin,
        "X-CSRF-Protection": "1",
      },
      cookieHeader: `accessToken=${accessToken}`,
      forwardCookies: true,
    });

    if (result.data?.success !== true) {
      return jsonResponse(
        {
          success: false,
          code: "INVALID_BACKEND_RESPONSE",
          message: "Logout could not be completed.",
        },
        502,
      );
    }

    const response = jsonResponse(result.data, result.status);
    for (const cookie of result.setCookies) {
      response.headers.append("Set-Cookie", cookie);
    }
    return response;
  } catch (error) {
    if (
      error instanceof ExpressApiError &&
      error.status === 401 &&
      ["UNAUTHORIZED", "INVALID_TOKEN", "TOKEN_REVOKED", "TOKEN_EXPIRED"].includes(
        error.code,
      )
    ) {
      const response = jsonResponse(
        {
          success: true,
          data: { message: "Session was already inactive." },
        },
        200,
      );
      return expireAuthCookie(response);
    }

    return expressErrorResponse(error);
  }
}
