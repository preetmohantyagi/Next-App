"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidEmail } from "@/components/auth/form-validation";
import { PasswordField } from "@/components/auth/PasswordField";
import { useAuth } from "@/hooks/useAuth";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setFeedback("");
  }

  function getBackendFieldErrors(details) {
    if (!Array.isArray(details)) {
      return {};
    }

    return details.reduce((mappedErrors, detail) => {
      if (typeof detail?.field !== "string" || typeof detail.message !== "string") {
        return mappedErrors;
      }

      const field = detail.field.split(".").pop();
      if (["email", "password"].includes(field)) {
        mappedErrors[field] = detail.message;
      }
      return mappedErrors;
    }, {});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submissionInProgress.current) {
      return;
    }

    const nextErrors = {};
    if (!values.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!isValidEmail(values.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!values.password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setFeedback("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      await login({
        email: values.email,
        password: values.password,
      });
      router.replace("/chat");
    } catch (error) {
      if (error?.code === "INVALID_CREDENTIALS") {
        setFeedback("Email or password is incorrect.");
      } else if (error?.status === 429) {
        setFeedback("Too many login attempts. Please wait and try again later.");
      } else if (
        error?.status === null ||
        [502, 503, 504].includes(error?.status)
      ) {
        setFeedback("Login is temporarily unavailable. Please try again later.");
      } else if (
        error?.status === 400 &&
        error?.code === "VALIDATION_ERROR"
      ) {
        const backendErrors = getBackendFieldErrors(error.details);
        setErrors(backendErrors);
        setFeedback(
          Object.keys(backendErrors).length > 0
            ? "Please review the highlighted fields."
            : "Please check your email and password.",
        );
      } else if (error?.code === "SESSION_NOT_ESTABLISHED") {
        setFeedback("We couldn't verify your login. Please try again.");
      } else {
        setFeedback("We couldn't log you in. Please try again.");
      }
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <h1
          id="login-heading"
          className="text-2xl font-semibold tracking-tight text-text-primary"
        >
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          Sign in to continue your ShopPilot journey.
        </p>
      </div>

      <form
        aria-labelledby="login-heading"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <Input
          id="login-email"
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          required
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          visible={passwordVisible}
          onToggle={() => setPasswordVisible((visible) => !visible)}
          error={errors.password}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="remember-me"
            className="inline-flex cursor-pointer items-center gap-2 text-sm text-text-secondary"
          >
            <input
              id="remember-me"
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 rounded border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            />
            Remember me
          </label>
          <a
            href="#forgot-password"
            className="rounded-md text-sm font-medium text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Forgot password?
          </a>
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full">
          Log in
        </Button>

        {feedback && (
          <p
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="rounded-lg bg-error/10 px-3 py-2.5 text-sm text-error"
          >
            {feedback}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        New to ShopPilot?{" "}
        <Link
          href="/register"
          className="rounded-sm font-medium text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
