const createError = require("../utils/createError");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL;
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY;

async function sendMessageToAI(
  message,
  conversationHistory = [],
  requirements = {},
  products = [],
  phase = "complete",
) {
  try {
    const response = await fetch(`${AI_SERVICE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Key": INTERNAL_API_KEY,
      },
      body: JSON.stringify({
        message,
        conversation_history: conversationHistory,
        requirements,
        products,
        phase,
      }),
      signal: AbortSignal.timeout(60000),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw createError(
        502,
        `AI service request failed with HTTP ${response.status}`,
        "AI_SERVICE_ERROR",
      );
    }
    if (
      !data ||
      typeof data.reply !== "string" ||
      !data.reply.trim() ||
      typeof data.intent !== "string" ||
      typeof data.requires_clarification !== "boolean" ||
      !Array.isArray(data.trace) ||
      !data.trace.every((item) => typeof item === "string") ||
      typeof data.category !== "string" ||
      !Number.isSafeInteger(data.budget) ||
      data.budget < 0 ||
      typeof data.brand !== "string" ||
      typeof data.use_case !== "string" ||
      !Array.isArray(data.preferences) ||
      !data.preferences.every((item) => typeof item === "string") ||
      typeof data.visual_prompt !== "string"
    ) {
      throw createError(
        502,
        "AI service returned an invalid response",
        "AI_INVALID_RESPONSE",
      );
    }

    return data;
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw createError(
        504,
        "AI service request timed out",
        "AI_SERVICE_TIMEOUT",
      );
    }
    if (error.statusCode) {
      throw error;
    }

    throw createError(
      502,
      "Unable to connect to AI service",
      "AI_SERVICE_UNAVAILABLE",
    );
  }
}

module.exports = { sendMessageToAI };
