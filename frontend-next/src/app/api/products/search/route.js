import { ExpressApiError, expressApiRequest } from "@/lib/server/express-api";
import { jsonResponse } from "@/lib/server/auth-proxy";

function validationError(field, message) {
  return jsonResponse(
    {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Invalid request data.",
      details: [{ field: `query.${field}`, message }],
    },
    400,
  );
}

export async function GET(request) {
  const searchParams = new URL(request.url).searchParams;
  const query = searchParams.get("query");
  const category = searchParams.get("category");

  if (query !== null && query.trim().length > 100) {
    return validationError("query", "Query cannot exceed 100 characters.");
  }
  if (category !== null && category.trim().length > 50) {
    return validationError("category", "Category cannot exceed 50 characters.");
  }

  const upstreamParams = new URLSearchParams();
  if (query !== null) {
    upstreamParams.set("query", query.trim());
  }
  if (category !== null) {
    upstreamParams.set("category", category.trim());
  }

  try {
    const result = await expressApiRequest(
      `/api/products/search?${upstreamParams.toString()}`,
      { cache: "no-store" },
    );
    return jsonResponse(result.data, result.status);
  } catch (error) {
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
        code: "PRODUCT_PROXY_ERROR",
        message: "Product search could not be completed.",
      },
      500,
    );
  }
}
