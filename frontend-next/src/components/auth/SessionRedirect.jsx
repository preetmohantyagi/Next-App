"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export function SessionRedirect() {
  const { refreshUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    refreshUser({ force: true })
      .then((user) => {
        if (active) {
          router.replace(user ? "/chat" : "/login");
        }
      })
      .catch(() => {
        if (active) {
          router.replace("/login");
        }
      });

    return () => {
      active = false;
    };
  }, [refreshUser, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <p
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="text-sm text-text-secondary"
      >
        Checking your session…
      </p>
    </main>
  );
}
