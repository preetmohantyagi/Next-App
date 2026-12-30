import {
  jsonResponse,
  readJsonObject,
  validateFrontendOrigin,
} from "@/lib/server/auth-proxy";
import {
  invalidConversationIdResponse,
  isValidConversationId,
  proxyConversationRequest,
} from "@/lib/server/conversation-proxy";

export async function POST(request, { params }) {
  const originCheck = validateFrontendOrigin(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const { id } = await params;
  if (!isValidConversationId(id)) {
    return invalidConversationIdResponse();
  }

  const parsedRequest = await readJsonObject(request);
  if (parsedRequest.response) {
    return parsedRequest.response;
  }

  const message =
    typeof parsedRequest.body.message === "string"
      ? parsedRequest.body.message.trim()
      : "";
  if (!message || message.length > 2000) {
    return jsonResponse(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid request data.",
        details: [
          {
            field: "body.message",
            message: message
              ? "Message cannot exceed 2000 characters."
              : "Message cannot be empty.",
          },
        ],
      },
      400,
    );
  }

  return proxyConversationRequest(
    `/api/conversations/${encodeURIComponent(id)}/messages`,
    {
      method: "POST",
      body: { message },
      origin: originCheck.origin,
    },
  );
}
