import { Spinner } from "@/components/ui";

/**
 * The single dashboard loading frame: Spinner centered in its parent
 * bounded content area. Every context (shell gate, route loading
 * boundary, page initial-data gates) renders its parent with a definite
 * height (the shell's flex scroll container), so this frame always
 * centers in the available main content area with no viewport math.
 */
export function DashboardLoadingFrame({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-1 items-center justify-center">
      <Spinner label={label} />
    </div>
  );
}
