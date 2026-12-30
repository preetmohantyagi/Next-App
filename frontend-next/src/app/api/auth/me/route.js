import { cookies } from "next/headers";
import { ExpressApiError } from "../../../../lib/server/express-api.js";
import {
  expireAuthCookie,
  expressErrorResponse,
  fetchAuthenticatedUser,
  jsonResponse,
} from "../../../../lib/server/auth-proxy.js";

export async function GET() {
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

  try {
    const user = await fetchAuthenticatedUser(`accessToken=${accessToken}`);
    return jsonResponse({ success: true, data: { user } }, 200);
  } catch (error) {
    const response = expressErrorResponse(error);
    if (error instanceof ExpressApiError && error.status === 401) {
      expireAuthCookie(response);
    }
    return response;
  }
}
