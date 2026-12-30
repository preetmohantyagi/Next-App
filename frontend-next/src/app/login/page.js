import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthRedirect } from "@/components/auth/AuthRedirect";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in | ShopPilot",
  description: "Log in to your ShopPilot account.",
};

export default function LoginPage() {
  return (
    <AuthRedirect>
      <AuthLayout>
        <LoginForm />
      </AuthLayout>
    </AuthRedirect>
  );
}
