"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidEmail } from "@/components/auth/form-validation";
import { PasswordField } from "@/components/auth/PasswordField";

export function LoginForm() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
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
    if (!values.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!isValidEmail(values.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!values.password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setNotice(
      Object.keys(nextErrors).length === 0
        ? "Sign-in is not connected yet."
        : "",
    );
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

        <Button type="submit" className="w-full">
          Log in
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
