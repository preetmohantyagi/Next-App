import { NextResponse } from "next/server";
import { ExpressApiError, expressApiRequest } from "./express-api.js";

if (typeof window !== "undefined") {
  throw new Error("Authentication proxy helpers can only be used on the server.");
}

export function jsonResponse(body, status) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export function expireAuthCookie(response) {
  response.cookies.set("accessToken", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function fetchAuthenticatedUser(cookieHeader) {
  const result = await expressApiRequest("/api/auth/me", {
    method: "GET",
    cookieHeader,
    forwardCookies: true,
    cache: "no-store",
  });

  const upstreamUser = result.data?.data?.user;
  if (
    !upstreamUser ||
    typeof upstreamUser.id !== "string" ||
    typeof upstreamUser.email !== "string"
  ) {
    throw new ExpressApiError({
      status: 502,
      code: "INVALID_AUTH_RESPONSE",
      message: "Authentication service returned an invalid session response.",
    });
  }

  return {
    id: upstreamUser.id,
    email: upstreamUser.email,
  };
}

function configurationError(message) {
  return jsonResponse(
    {
      success: false,
      code: "SERVER_CONFIGURATION_ERROR",
      message,
    },
    500,
  );
}

export function validateFrontendOrigin(request) {
  const configuredOrigin = process.env.FRONTEND_ORIGIN;
  if (!configuredOrigin) {
    return {
      response: configurationError("FRONTEND_ORIGIN is not configured."),
    };
  }

  let expectedOrigin;
  try {
    const parsedOrigin = new URL(configuredOrigin);
    if (
      !["http:", "https:"].includes(parsedOrigin.protocol) ||
      parsedOrigin.username ||
      parsedOrigin.password ||
      parsedOrigin.pathname !== "/" ||
      parsedOrigin.search ||
      parsedOrigin.hash
    ) {
      return {
        response: configurationError(
          "FRONTEND_ORIGIN must be an HTTP or HTTPS origin.",
        ),
      };
    }
    expectedOrigin = parsedOrigin.origin;
  } catch {
    return {
      response: configurationError(
        "FRONTEND_ORIGIN must be an HTTP or HTTPS origin.",
      ),
    };
  }

  if (request.headers.get("origin") !== expectedOrigin) {
    return {
      response: jsonResponse(
        {
          success: false,
          code: "INVALID_ORIGIN",
          message: "Request origin is not allowed.",
        },
        403,
      ),
    };
  }

  return { origin: expectedOrigin };
}

export async function readJsonObject(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return {
      response: jsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message: "Request body must contain valid JSON.",
        },
        400,
      ),
    };
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      response: jsonResponse(
        {
          success: false,
          code: "INVALID_REQUEST",
          message: "Request body must be a JSON object.",
        },
        400,
      ),
    };
  }

  return { body };
}

export function validateRequiredStrings(body, fields) {
  const details = fields
    .filter((field) => typeof body[field] !== "string" || body[field].length === 0)
    .map((field) => ({
      field,
      message: `${field} is required and must be a non-empty string.`,
    }));

  if (details.length === 0) {
    return null;
  }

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

export function expressErrorResponse(error) {
  if (error instanceof ExpressApiError) {
    const status =
      Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
        ? error.status
        : 502;
    const body = {
      success: false,
      code: error.code,
      message: error.message,
    };
    if (error.details !== undefined) {
      body.details = error.details;
    }

    return jsonResponse(body, status);
  }

  return jsonResponse(
    {
      success: false,
      code: "AUTH_PROXY_ERROR",
      message: "Authentication request could not be completed.",
    },
    500,
  );
}
