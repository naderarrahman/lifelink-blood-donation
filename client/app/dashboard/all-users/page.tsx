import { requireServerRole } from "@/lib/server-auth";
import { AllUsersClient } from "./AllUsersClient";

export default async function AllUsersPage() {
  await requireServerRole(["admin"], "/dashboard/all-users");
  return <AllUsersClient />;
}
