import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";

// Segment-level loading boundary: renders inside the persistent dashboard
// layout's children slot via the shared frame, at the same center as every
// other dashboard loading state.
export default function DashboardLoading() {
  return <DashboardLoadingFrame />;
}
