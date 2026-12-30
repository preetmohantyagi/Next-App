"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateRegistration } from "@/components/auth/form-validation";
import { PasswordField } from "@/components/auth/PasswordField";

export function RegisterForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const submissionInProgress = useRef(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      const nextErrors = { ...current, [name]: "" };
      if (name === "password") {
        nextErrors.confirmPassword = "";
      }
      return nextErrors;
    });
    setFeedback((current) =>
      current?.type === "success" ? current : null,
    );
  }

  function getBackendFieldErrors(details) {
    if (!Array.isArray(details)) {
      return {};
    }

    return details.reduce((mappedErrors, detail) => {
      if (typeof detail?.field !== "string" || typeof detail.message !== "string") {
        return mappedErrors;
      }

      const backendField = detail.field.split(".").pop();
      const formField = backendField === "fullName" ? "name" : backendField;
      if (["name", "email", "password"].includes(formField)) {
        mappedErrors[formField] = detail.message;
      }
      return mappedErrors;
    }, {});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submissionInProgress.current || registrationComplete) {
      return;
    }

    const validationErrors = validateRegistration(values);
    setErrors(validationErrors);
    setFeedback(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      let response;
      try {
        response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            password: values.password,
          }),
        });
      } catch {
        setFeedback({
          type: "error",
          message: "Registration is temporarily unavailable. Please try again later.",
        });
        return;
      }

      let responseBody = null;
      try {
        responseBody = await response.json();
      } catch {
        responseBody = null;
      }

      if (response.ok && responseBody?.success === true) {
        setRegistrationComplete(true);
        setFeedback({
          type: "success",
          message: "Your account has been created. Log in separately to start using ShopPilot.",
          showLoginLink: true,
        });
        return;
      }

      if (response.status === 409 && responseBody?.code === "EMAIL_EXISTS") {
        setErrors((current) => ({
          ...current,
          email: "This email address is already registered.",
        }));
        setFeedback({
          type: "error",
          message: "This email is already registered. You can log in instead.",
          showLoginLink: true,
        });
        return;
      }

      if (
        response.status === 400 &&
        responseBody?.code === "VALIDATION_ERROR"
      ) {
        const backendFieldErrors = getBackendFieldErrors(responseBody.details);
        setErrors(backendFieldErrors);
        setFeedback({
          type: "error",
          message:
            Object.keys(backendFieldErrors).length > 0
              ? "Please review the highlighted fields."
              : "Please check your information and try again.",
        });
        return;
      }

      if (response.status === 429) {
        setFeedback({
          type: "error",
          message: "Too many registration attempts. Please wait and try again later.",
        });
        return;
      }

      if ([502, 503, 504].includes(response.status)) {
        setFeedback({
          type: "error",
          message: "Registration is temporarily unavailable. Please try again later.",
        });
        return;
      }

      setFeedback({
        type: "error",
        message: "We couldn't create your account. Please try again.",
      });
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <h1
          id="register-heading"
          className="text-2xl font-semibold tracking-tight text-text-primary"
        >
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          Set up your ShopPilot profile to get started.
        </p>
      </div>

      <form
        aria-labelledby="register-heading"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <Input
          id="register-name"
          name="name"
          label="Name"
          placeholder="Your name"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          required
          error={errors.name}
        />

        <Input
          id="register-email"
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
          id="register-password"
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          visible={passwordVisible}
          onToggle={() => setPasswordVisible((visible) => !visible)}
          autoComplete="new-password"
          error={errors.password}
        />

        <PasswordField
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          value={values.confirmPassword}
          onChange={handleChange}
          visible={confirmationVisible}
          onToggle={() =>
            setConfirmationVisible((visible) => !visible)
          }
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        <Button
          type="submit"
          loading={isSubmitting}
          disabled={registrationComplete}
          className="w-full"
        >
          {registrationComplete ? "Account created" : "Create account"}
        </Button>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            aria-live={feedback.type === "error" ? "assertive" : "polite"}
            aria-atomic="true"
            className={`rounded-lg px-3 py-2.5 text-sm ${
              feedback.type === "success"
                ? "bg-success/10 text-success"
                : "bg-error/10 text-error"
            }`}
          >
            <p>{feedback.message}</p>
            {feedback.showLoginLink && (
              <Link
                href="/login"
                className="mt-1 inline-block rounded-sm font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              >
                Log in
              </Link>
            )}
          </div>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded-sm font-medium text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
