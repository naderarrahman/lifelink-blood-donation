import { redirect } from "next/navigation";
import { getServerAuthResult, isSafeInternalPath } from "@/lib/server-auth";
import { RegisterClient } from "./RegisterClient";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const result = await getServerAuthResult();
  if (result.status === "unavailable") {
    // Fail closed: never guess auth state (or bounce to /dashboard) while
    // the session store is unreachable — the error boundary handles retry.
    throw new Error("Authentication is temporarily unavailable");
  }
  if (result.status === "authenticated") {
    const { next } = await searchParams;
    const target = typeof next === "string" ? next : undefined;
    redirect(isSafeInternalPath(target) ? target : "/dashboard");
  }
  return <RegisterClient />;
}
