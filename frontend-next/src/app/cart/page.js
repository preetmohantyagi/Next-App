import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SessionRedirect } from "@/components/auth/SessionRedirect";
import { CartWorkspace } from "@/components/cart/CartWorkspace";
import { ExpressApiError } from "@/lib/server/express-api";
import { fetchAuthenticatedUser } from "@/lib/server/auth-proxy";

export const metadata = {
  title: "Your cart | ShopPilot",
  description: "Manage and review your ShopPilot draft cart.",
};

function CartSessionUnavailable() {
  return (
    <main className="flex min-h-screen items-center bg-background py-16">
      <Container>
        <section
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-8 text-center shadow-sm"
        >
          <h1 className="text-xl font-semibold text-text-primary">
            We couldn&apos;t verify your session
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            ShopPilot is temporarily unable to check your account. Please try
            again in a moment.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-lg font-medium text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Return to ShopPilot
          </Link>
        </section>
      </Container>
    </main>
  );
}

function SessionChecking() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <p role="status" aria-live="polite" className="text-sm text-text-secondary">
        Checking your session…
      </p>
    </main>
  );
}

async function CartPageContent() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return <SessionRedirect />;
  }

  try {
    await fetchAuthenticatedUser(`accessToken=${accessToken}`);
  } catch (error) {
    if (error instanceof ExpressApiError && error.status === 401) {
      return <SessionRedirect />;
    }
    return <CartSessionUnavailable />;
  }

  return <CartWorkspace />;
}

export default function CartPage() {
  return (
    <Suspense fallback={<SessionChecking />}>
      <CartPageContent />
    </Suspense>
  );
}
