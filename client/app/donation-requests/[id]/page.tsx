import { requireServerSession } from "@/lib/server-auth";
import { RequestDetailsClient } from "./RequestDetailsClient";

export default async function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireServerSession(`/donation-requests/${id}`);
  return <RequestDetailsClient />;
}
