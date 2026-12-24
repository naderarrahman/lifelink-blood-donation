import { requireServerRole } from "@/lib/server-auth";
import { MyRequestsClient } from "./MyRequestsClient";

export default async function MyRequestsPage() {
  await requireServerRole(["donor", "admin"], "/dashboard/my-donation-requests");
  return <MyRequestsClient />;
}
