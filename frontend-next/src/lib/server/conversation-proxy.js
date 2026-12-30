import { cookies } from "next/headers";
import {
  ExpressApiError,
  expressApiRequest,
} from "@/lib/server/express-api";
import {
  expireAuthCookie,
  expressErrorResponse,
  jsonResponse,
} from "@/lib/server/auth-proxy";

export function invalidConversationIdResponse() {
  return jsonResponse(
    {
      success: false,
      code: "INVALID_CONVERSATION_ID",
      message: "Conversation ID is invalid.",
    },
    400,
  );
}

export function isValidConversationId(id) {
  return typeof id === "string" && /^[a-f\d]{24}$/i.test(id);
}

export async function proxyConversationRequest(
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
    const response = expressErrorResponse(error);
    if (error instanceof ExpressApiError && error.status === 401) {
      expireAuthCookie(response);
    }
    return response;
  }
}
