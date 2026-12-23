import { requireServerSession } from "@/lib/server-auth";
import { RequestDetailsClient } from "./RequestDetailsClient";

type RequestDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RequestDetailsPage({
  params,
}: RequestDetailsPageProps) {
  const { id } = await params;

  await requireServerSession(`/donation-requests/${id}`);

  return <RequestDetailsClient id={id} />;
}
