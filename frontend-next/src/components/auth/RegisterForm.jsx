"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidEmail } from "@/components/auth/form-validation";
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
  const [notice, setNotice] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setNotice("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    if (!values.name.trim()) {
      nextErrors.name = "Enter your name.";
    }
    if (!values.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!isValidEmail(values.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!values.password) {
      nextErrors.password = "Create a password.";
    }
    if (!values.confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (values.password !== values.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    setNotice(
      Object.keys(nextErrors).length === 0
        ? "Account creation is not connected yet."
        : "",
    );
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

        <Button type="submit" className="w-full">
          Create account
        </Button>

        {notice && (
          <p
            role="status"
            className="rounded-lg bg-indigo-50 px-3 py-2.5 text-sm text-primary"
          >
            {notice}
          </p>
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
