import { proxyConversationRequest, isValidConversationId, invalidConversationIdResponse } from "@/lib/server/conversation-proxy";

export async function GET(_request, { params }) {
  const { id } = await params;
  if (!isValidConversationId(id)) {
    return invalidConversationIdResponse();
  }

  return proxyConversationRequest(
    `/api/conversations/${encodeURIComponent(id)}`,
  );
}
