import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";

async function ModeratorAccessGate({ children }) {
  // Admins inherit all moderator dashboard capabilities.
  await requireDashboardRole("moderator", "admin");
  return children;
}

export default function ModeratorLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Checking access...</div>
      }
    >
      <ModeratorAccessGate>{children}</ModeratorAccessGate>
    </Suspense>
  );
}
