import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { sanitizeRedirectPath } from "@/lib/auth/redirect";
import { getServerAuthState } from "@/lib/auth/serverState";

type RegisterPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const authState = await getServerAuthState();

  if (authState.isLoggedIn) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params.next ?? "/dashboard");

  return <RegisterForm nextPath={nextPath} />;
}
