"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

function AuthLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex items-center gap-3 text-sm text-text-secondary"
      >
        <span
          aria-hidden="true"
          className="size-5 animate-spin rounded-full border-2 border-primary border-r-transparent"
        />
        Checking your account…
      </div>
    </main>
  );
}

export function AuthRedirect({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/chat");
    }
  }, [isLoading, router, user]);

  if (isLoading || user) {
    return <AuthLoading />;
  }

  return children;
}
