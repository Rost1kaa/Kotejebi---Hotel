import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { getServerAuthState } from "@/lib/auth/serverState";

export default async function RegisterPage() {
  const authState = await getServerAuthState();

  if (authState.isLoggedIn) {
    redirect("/dashboard");
  }

  return <RegisterForm />;
}
