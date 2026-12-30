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
  const invalidFields = validateRequiredStrings(body, ["name", "email", "password"]);
  if (invalidFields) {
    return invalidFields;
  }

  try {
    const result = await expressApiRequest("/api/auth/register", {
      method: "POST",
      body: {
        fullName: body.name,
        email: body.email,
        password: body.password,
      },
      headers: {
        Origin: originCheck.origin,
        "X-CSRF-Protection": "1",
      },
    });

    return jsonResponse(result.data, result.status);
  } catch (error) {
    return expressErrorResponse(error);
  }
}
