import { redirect } from "next/navigation";
import { getServerAuth } from "@/lib/server-auth";
import { LoginClient } from "./LoginClient";

export default async function LoginPage() {
  const user = await getServerAuth();
  if (user) redirect("/dashboard");
  return <LoginClient />;
}
