import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ExpressApiError } from "@/lib/server/express-api";
import { fetchAuthenticatedUser } from "@/lib/server/auth-proxy";
import { SessionRedirect } from "@/components/auth/SessionRedirect";

export const metadata = {
  title: "ShopPilot workspace",
  description: "Your authenticated ShopPilot workspace.",
};

function SessionUnavailable() {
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

async function ChatPageContent() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return <SessionRedirect />;
  }

  let user;
  try {
    user = await fetchAuthenticatedUser(`accessToken=${accessToken}`);
  } catch (error) {
    if (error instanceof ExpressApiError && error.status === 401) {
      return <SessionRedirect />;
    }
    return <SessionUnavailable />;
  }

  return (
    <main className="min-h-screen bg-background py-16">
      <Container>
        <section className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            You&apos;re signed in
          </h1>
          <p className="mt-3 text-text-secondary">Account: {user.email}</p>
          <p className="mt-5 text-sm leading-6 text-text-secondary">
            Your ShopPilot chat workspace will be available in a later step.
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

export default function ChatPage() {
  return (
    <Suspense fallback={<SessionChecking />}>
      <ChatPageContent />
    </Suspense>
  );
}
