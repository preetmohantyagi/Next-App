const assert = require("node:assert/strict");
const test = require("node:test");

test("includes the upstream HTTP status when the AI service fails", async () => {
  const previousUrl = process.env.AI_SERVICE_URL;
  const previousKey = process.env.INTERNAL_API_KEY;
  const previousFetch = global.fetch;

  process.env.AI_SERVICE_URL = "http://ai-service.test";
  process.env.INTERNAL_API_KEY = "test-key";
  global.fetch = async () => ({
    ok: false,
    status: 401,
    json: async () => ({ detail: "Unauthorized" }),
  });

  const servicePath = require.resolve("../src/services/aiService");
  delete require.cache[servicePath];

  try {
    const { sendMessageToAI } = require(servicePath);

    await assert.rejects(sendMessageToAI("hello"), (error) => {
      assert.equal(error.statusCode, 502);
      assert.equal(error.code, "AI_SERVICE_ERROR");
      assert.match(error.message, /HTTP 401/);
      return true;
    });
  } finally {
    global.fetch = previousFetch;
    delete require.cache[servicePath];

    if (previousUrl === undefined) {
      delete process.env.AI_SERVICE_URL;
    } else {
      process.env.AI_SERVICE_URL = previousUrl;
    }

    if (previousKey === undefined) {
      delete process.env.INTERNAL_API_KEY;
    } else {
      process.env.INTERNAL_API_KEY = previousKey;
    }
  }
});
