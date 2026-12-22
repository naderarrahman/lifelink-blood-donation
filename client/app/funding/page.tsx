import { requireServerSession } from "@/lib/server-auth";
import { FundingClient } from "./FundingClient";

export default async function FundingPage() {
  await requireServerSession("/funding");
  return <FundingClient />;
}
