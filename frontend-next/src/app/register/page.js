import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthRedirect } from "@/components/auth/AuthRedirect";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create an account | ShopPilot",
  description: "Create your ShopPilot account.",
};

export default function RegisterPage() {
  return (
    <AuthRedirect>
      <AuthLayout>
        <RegisterForm />
      </AuthLayout>
    </AuthRedirect>
  );
}
