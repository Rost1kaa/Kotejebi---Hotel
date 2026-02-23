import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/LoginForm";
import { sanitizeRedirectPath } from "@/lib/auth/redirect";
import { getServerAuthState } from "@/lib/auth/serverState";

type LoginPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const authState = await getServerAuthState();

  if (authState.isLoggedIn) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params.next ?? "/dashboard");

  return <LoginForm nextPath={nextPath} />;
}
