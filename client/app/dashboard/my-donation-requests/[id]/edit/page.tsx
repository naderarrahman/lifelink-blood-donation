import { requireServerRole } from "@/lib/server-auth";
import { EditRequestClient } from "./EditRequestClient";

export default async function EditRequestPage() {
  await requireServerRole(["donor", "admin"]);
  return <EditRequestClient />;
}
