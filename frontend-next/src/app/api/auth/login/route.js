import { expressApiRequest } from "../../../../lib/server/express-api.js";
import {
  expressErrorResponse,
  jsonResponse,
  readJsonObject,
  validateFrontendOrigin,
  validateRequiredStrings,
} from "../../../../lib/server/auth-proxy.js";

export async function POST(request) {
  const originCheck = validateFrontendOrigin(request);
  if (originCheck.response) {
    return originCheck.response;
  }

  const parsedRequest = await readJsonObject(request);
  if (parsedRequest.response) {
    return parsedRequest.response;
  }

  const { body } = parsedRequest;
  const invalidFields = validateRequiredStrings(body, ["email", "password"]);
  if (invalidFields) {
    return invalidFields;
  }

  try {
    const result = await expressApiRequest("/api/auth/login", {
      method: "POST",
      body: {
        email: body.email,
        password: body.password,
      },
      headers: {
        Origin: originCheck.origin,
        "X-CSRF-Protection": "1",
      },
    });

    const response = jsonResponse(result.data, result.status);
    for (const cookie of result.setCookies) {
      response.headers.append("Set-Cookie", cookie);
    }
    return response;
  } catch (error) {
    return expressErrorResponse(error);
  }
}
