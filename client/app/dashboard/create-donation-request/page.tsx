import { requireServerRole } from "@/lib/server-auth";
import { CreateRequestClient } from "./CreateRequestClient";

export default async function CreateRequestPage() {
  await requireServerRole(["donor", "admin"], "/dashboard/create-donation-request");
  return <CreateRequestClient />;
}
