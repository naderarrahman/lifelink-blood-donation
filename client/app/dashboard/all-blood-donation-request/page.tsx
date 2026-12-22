import { requireServerRole } from "@/lib/server-auth";
import { AllRequestsClient } from "./AllRequestsClient";

export default async function AllRequestsPage() {
  await requireServerRole(["volunteer", "admin"]);
  return <AllRequestsClient />;
}
