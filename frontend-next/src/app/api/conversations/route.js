import {
  expressErrorResponse,
  jsonResponse,
  readJsonObject,
  validateFrontendOrigin,
} from "@/lib/server/auth-proxy";
import { proxyConversationRequest } from "@/lib/server/conversation-proxy";

export async function GET() {
  return proxyConversationRequest("/api/conversations");
}

export async function POST(request) {
  const originCheck = validateFrontendOrigin(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const parsedRequest = await readJsonObject(request);
  if (parsedRequest.response) {
    return parsedRequest.response;
  }

  const { title } = parsedRequest.body;
  if (title !== undefined && (typeof title !== "string" || title.length > 100)) {
    return jsonResponse(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid request data.",
        details: [
          {
            field: "body.title",
            message: "Title must be a string no longer than 100 characters.",
          },
        ],
      },
      400,
    );
  }

  try {
    return await proxyConversationRequest(
      "/api/conversations",
      {
        method: "POST",
        body: title === undefined ? {} : { title },
        origin: originCheck.origin,
      },
    );
  } catch (error) {
    return expressErrorResponse(error);
  }
}
