import { redirect } from "next/navigation";
import { getServerAuth } from "@/lib/server-auth";
import { RegisterClient } from "./RegisterClient";

export default async function RegisterPage() {
  const user = await getServerAuth();
  if (user) redirect("/dashboard");
  return <RegisterClient />;
}
