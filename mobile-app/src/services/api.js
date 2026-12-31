const REQUEST_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getApiUrl(path) {
  const configuredBase = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!configuredBase) {
    throw new ApiError({
      status: null,
      code: "MOBILE_API_NOT_CONFIGURED",
      message: "Set EXPO_PUBLIC_API_BASE_URL in mobile-app/.env and restart Expo.",
    });
  }

  let baseUrl;
  try {
    baseUrl = new URL(configuredBase);
  } catch {
    throw new ApiError({
      status: null,
      code: "INVALID_MOBILE_API_URL",
      message: "EXPO_PUBLIC_API_BASE_URL must be an absolute HTTP or HTTPS URL.",
    });
  }

  if (
    !["http:", "https:"].includes(baseUrl.protocol) ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.pathname !== "/" ||
    baseUrl.search ||
    baseUrl.hash
  ) {
    throw new ApiError({
      status: null,
      code: "INVALID_MOBILE_API_URL",
      message: "EXPO_PUBLIC_API_BASE_URL must use HTTP or HTTPS.",
    });
  }

  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//")
  ) {
    throw new TypeError("ShopPilot API paths must start with a single slash.");
  }

  return new URL(path, baseUrl.origin);
}

function parseBody(text, status) {
  if (!text.trim()) {
    return null;
  }

  try {
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body)
      ? body
      : null;
  } catch {
    throw new ApiError({
      status,
      code: "INVALID_API_RESPONSE",
      message: "ShopPilot returned an invalid response.",
    });
  }
}

export async function apiRequest(path, { method = "GET", body } = {}) {
  const requestUrl = getApiUrl(path);
  const configuredOrigin = process.env.EXPO_PUBLIC_REQUEST_ORIGIN;
  if (!configuredOrigin) {
    throw new ApiError({
      status: null,
      code: "MOBILE_ORIGIN_NOT_CONFIGURED",
      message: "Set EXPO_PUBLIC_REQUEST_ORIGIN to the configured Next.js origin.",
    });
  }
  let requestOrigin;
  try {
    const originUrl = new URL(configuredOrigin);
    if (
      !["http:", "https:"].includes(originUrl.protocol) ||
      originUrl.username ||
      originUrl.password ||
      originUrl.pathname !== "/" ||
      originUrl.search ||
      originUrl.hash
    ) {
      throw new Error("Invalid origin");
    }
    requestOrigin = originUrl.origin;
  } catch {
    throw new ApiError({
      status: null,
      code: "INVALID_MOBILE_ORIGIN",
      message: "EXPO_PUBLIC_REQUEST_ORIGIN must be an HTTP or HTTPS origin.",
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = {
    Accept: "application/json",
    Origin: requestOrigin,
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  try {
    let response;
    try {
      response = await fetch(requestUrl.toString(), {
        method,
        credentials: "include",
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new ApiError({
        status: null,
        code: controller.signal.aborted ? "API_TIMEOUT" : "API_UNAVAILABLE",
        message: controller.signal.aborted
          ? "ShopPilot did not respond in time. Check the server and try again."
          : "ShopPilot could not reach its server. Check your connection and try again.",
      });
    }

    let responseText;
    try {
      responseText = await response.text();
    } catch {
      throw new ApiError({
        status: null,
        code: controller.signal.aborted ? "API_TIMEOUT" : "API_UNAVAILABLE",
        message: controller.signal.aborted
          ? "ShopPilot did not respond in time. Check the server and try again."
          : "ShopPilot could not read the server response. Try again.",
      });
    }
    const responseBody = parseBody(responseText, response.status);
    if (!response.ok || responseBody?.success === false) {
      throw new ApiError({
        status: response.status,
        code:
          typeof responseBody?.code === "string"
            ? responseBody.code
            : "API_REQUEST_FAILED",
        message:
          typeof responseBody?.message === "string"
            ? responseBody.message
            : "The ShopPilot request could not be completed.",
        details: responseBody?.details,
      });
    }

    return responseBody;
  } finally {
    clearTimeout(timeoutId);
  }
}
