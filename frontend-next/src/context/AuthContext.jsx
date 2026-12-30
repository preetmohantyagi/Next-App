"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const AuthContext = createContext(null);

export class AuthRequestError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.name = "AuthRequestError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getPublicUser(user) {
  if (
    !user ||
    typeof user !== "object" ||
    typeof user.id !== "string" ||
    typeof user.email !== "string"
  ) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    ...(typeof user.fullName === "string" ? { fullName: user.fullName } : {}),
  };
}

async function readResponseBody(response) {
  try {
    const body = await response.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? body
      : null;
  } catch {
    return null;
  }
}

function createResponseError(response, body) {
  return new AuthRequestError({
    status: response.status,
    code:
      typeof body?.code === "string" ? body.code : "AUTH_REQUEST_FAILED",
    message:
      typeof body?.message === "string"
        ? body.message
        : "Authentication request could not be completed.",
    details: body?.details,
  });
}

function createUnavailableError() {
  return new AuthRequestError({
    status: null,
    code: "AUTH_SERVICE_UNAVAILABLE",
    message: "Authentication service is temporarily unavailable.",
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const sessionCheckVersion = useRef(0);
  const sessionCheckPromise = useRef(null);

  const refreshUser = useCallback(({ force = false } = {}) => {
    if (sessionCheckPromise.current && !force) {
      return sessionCheckPromise.current;
    }

    const requestVersion = ++sessionCheckVersion.current;
    setIsLoading(true);

    let request;
    request = (async () => {
      try {
        let response;
        try {
          response = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          });
        } catch {
          throw createUnavailableError();
        }

        const body = await readResponseBody(response);
        if (response.status === 401) {
          if (requestVersion === sessionCheckVersion.current) {
            setUser(null);
            setAuthError(null);
          }
          return null;
        }
        if (!response.ok) {
          throw createResponseError(response, body);
        }

        const sessionUser = getPublicUser(body?.data?.user);
        if (body?.success !== true || !sessionUser) {
          throw new AuthRequestError({
            status: 502,
            code: "INVALID_AUTH_RESPONSE",
            message: "Unable to verify your session.",
          });
        }

        if (requestVersion === sessionCheckVersion.current) {
          setUser((currentUser) =>
            currentUser?.id === sessionUser.id && currentUser.fullName
              ? { ...sessionUser, fullName: currentUser.fullName }
              : sessionUser,
          );
          setAuthError(null);
        }
        return sessionUser;
      } catch (error) {
        const safeError =
          error instanceof AuthRequestError
            ? error
            : createUnavailableError();
        if (requestVersion === sessionCheckVersion.current) {
          setUser(null);
          setAuthError(safeError.message);
        }
        throw safeError;
      } finally {
        if (requestVersion === sessionCheckVersion.current) {
          setIsLoading(false);
          if (sessionCheckPromise.current === request) {
            sessionCheckPromise.current = null;
          }
        }
      }
    })();

    sessionCheckPromise.current = request;
    return request;
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      let response;
      try {
        response = await fetch("/api/auth/login", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });
      } catch {
        throw createUnavailableError();
      }

      const body = await readResponseBody(response);
      if (!response.ok) {
        throw createResponseError(response, body);
      }

      const loginUser = getPublicUser(body?.data?.user);
      if (body?.success !== true || !loginUser) {
        throw new AuthRequestError({
          status: 502,
          code: "INVALID_AUTH_RESPONSE",
          message: "Login could not be verified.",
        });
      }

      sessionCheckVersion.current += 1;
      sessionCheckPromise.current = null;
      setUser(null);
      setAuthError(null);

      const verifiedUser = await refreshUser({ force: true });
      if (!verifiedUser) {
        throw new AuthRequestError({
          status: 401,
          code: "SESSION_NOT_ESTABLISHED",
          message: "Login could not be verified.",
        });
      }

      const authenticatedUser = {
        ...verifiedUser,
        ...(loginUser.fullName ? { fullName: loginUser.fullName } : {}),
      };
      setUser(authenticatedUser);
      setAuthError(null);
      return authenticatedUser;
    },
    [refreshUser],
  );

  const logout = useCallback(async () => {
    let response;
    try {
      response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } catch {
      throw createUnavailableError();
    }

    const body = await readResponseBody(response);
    if (!response.ok) {
      throw createResponseError(response, body);
    }
    if (body?.success !== true) {
      throw new AuthRequestError({
        status: 502,
        code: "INVALID_AUTH_RESPONSE",
        message: "Logout could not be completed.",
      });
    }

    sessionCheckVersion.current += 1;
    sessionCheckPromise.current = null;
    setUser(null);
    setAuthError(null);
    setIsLoading(false);
    return body.data;
  }, []);

  useEffect(() => {
    let active = true;
    refreshUser().catch((error) => {
      if (active && error instanceof AuthRequestError) {
        setAuthError(error.message);
      }
    });

    return () => {
      active = false;
    };
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      authError,
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, authError, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
