export class ConversationApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "ConversationApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ConversationApiError({
      status: null,
      code: "CONVERSATION_SERVICE_UNAVAILABLE",
      message: "ShopPilot could not reach the conversation service. Try again.",
    });
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new ConversationApiError({
      status: 502,
      code: "INVALID_CONVERSATION_RESPONSE",
      message: "The conversation service returned an invalid response.",
    });
  }

  if (!response.ok || result?.success !== true) {
    const message =
      response.status >= 500
        ? "The conversation service is temporarily unavailable. Try again."
        : typeof result?.message === "string"
          ? result.message
          : "The conversation request could not be completed.";

    throw new ConversationApiError({
      status: response.status,
      code:
        typeof result?.code === "string"
          ? result.code
          : "CONVERSATION_REQUEST_FAILED",
      message,
      details: result?.details,
    });
  }

  return result.data;
}

export async function listConversations() {
  const conversations = await request("/api/conversations");
  if (
    !Array.isArray(conversations) ||
    conversations.some(
      (conversation) =>
        !conversation ||
        typeof conversation._id !== "string" ||
        typeof conversation.title !== "string",
    )
  ) {
    throw new ConversationApiError({
      status: 502,
      code: "INVALID_CONVERSATION_RESPONSE",
      message: "The conversation service returned an invalid history.",
    });
  }

  return conversations;
}

export async function createConversation() {
  const conversation = await request("/api/conversations", {
    method: "POST",
    body: {},
  });
  if (!conversation || typeof conversation._id !== "string") {
    throw new ConversationApiError({
      status: 502,
      code: "INVALID_CONVERSATION_RESPONSE",
      message: "The conversation service could not create a conversation.",
    });
  }

  return conversation;
}

export async function getConversation(id) {
  const conversation = await request(
    `/api/conversations/${encodeURIComponent(id)}`,
  );
  if (!conversation || !Array.isArray(conversation.messages)) {
    throw new ConversationApiError({
      status: 502,
      code: "INVALID_CONVERSATION_RESPONSE",
      message: "The conversation service returned invalid messages.",
    });
  }

  return conversation;
}

export async function sendConversationMessage(id, message) {
  const result = await request(
    `/api/conversations/${encodeURIComponent(id)}/messages`,
    {
      method: "POST",
      body: { message },
    },
  );

  if (
    !result ||
    typeof result.reply !== "string" ||
    !result.conversation ||
    !Array.isArray(result.conversation.messages)
  ) {
    throw new ConversationApiError({
      status: 502,
      code: "INVALID_CONVERSATION_RESPONSE",
      message: "The conversation service returned an invalid AI response.",
    });
  }

  return result;
}
