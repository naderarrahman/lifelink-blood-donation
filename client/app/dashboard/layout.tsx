import { requireServerSession } from "@/lib/server-auth";
import { DashboardShell } from "@/components/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireServerSession();
  return <DashboardShell>{children}</DashboardShell>;
}
