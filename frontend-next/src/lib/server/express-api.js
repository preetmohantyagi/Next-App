if (typeof window !== "undefined") {
  throw new Error("The Express API client can only be used on the server.");
}

export class ExpressApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "ExpressApiError";
    this.status = status;
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
  }
}

function getBaseUrl() {
  const configuredUrl = process.env.EXPRESS_API_BASE_URL;
  if (!configuredUrl) {
    throw new Error("EXPRESS_API_BASE_URL is not configured.");
  }

  let baseUrl;
  try {
    baseUrl = new URL(configuredUrl);
  } catch {
    throw new Error("EXPRESS_API_BASE_URL must be an absolute URL.");
  }

  if (!["http:", "https:"].includes(baseUrl.protocol)) {
    throw new Error("EXPRESS_API_BASE_URL must use HTTP or HTTPS.");
  }

  return baseUrl;
}

function getRequestUrl(path, baseUrl) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) {
    throw new TypeError("Express API paths must start with a single slash.");
  }

  const requestUrl = new URL(path, baseUrl.origin);
  if (requestUrl.origin !== baseUrl.origin) {
    throw new TypeError("Express API paths must remain on the configured origin.");
  }

  return requestUrl;
}

async function parseResponseBody(response) {
  const text = await response.text();
  if (!text.trim()) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new ExpressApiError({
      status: response.status,
      code: "INVALID_JSON_RESPONSE",
      message: "Express API returned an invalid JSON response.",
    });
  }
}

function getSetCookies(headers) {
  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const setCookie = headers.get("set-cookie");
  return setCookie ? [setCookie] : [];
}

export async function expressApiRequest(
  path,
  {
    method = "GET",
    body,
    headers = {},
    cookieHeader,
    forwardCookies = false,
    cache = "no-store",
    signal,
  } = {},
) {
  const baseUrl = getBaseUrl();
  const requestUrl = getRequestUrl(path, baseUrl);
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (forwardCookies) {
    if (cookieHeader) {
      requestHeaders.set("Cookie", cookieHeader);
    }
  } else {
    requestHeaders.delete("Cookie");
  }

  let response;
  try {
    response = await fetch(requestUrl, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache,
      signal,
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError";
    const aborted = error?.name === "AbortError";
    throw new ExpressApiError({
      status: null,
      code: timedOut
        ? "EXPRESS_API_TIMEOUT"
        : aborted
          ? "EXPRESS_API_ABORTED"
          : "EXPRESS_API_UNAVAILABLE",
      message: timedOut
        ? "The Express API request timed out."
        : aborted
          ? "The Express API request was aborted."
          : "Unable to connect to the Express API.",
    });
  }

  const data = await parseResponseBody(response);
  if (!response.ok) {
    const errorBody =
      data && typeof data === "object" && !Array.isArray(data) ? data : {};

    throw new ExpressApiError({
      status: response.status,
      code:
        typeof errorBody.code === "string"
          ? errorBody.code
          : "EXPRESS_API_ERROR",
      message:
        typeof errorBody.message === "string"
          ? errorBody.message
          : `Express API request failed with status ${response.status}.`,
      details: errorBody.details,
    });
  }

  return {
    status: response.status,
    data,
    setCookies: getSetCookies(response.headers),
  };
}
