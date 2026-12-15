import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";

async function MentorAccessGate({ children }) {
  // Admins inherit all mentor dashboard capabilities.
  await requireDashboardRole("mentor", "admin");
  return children;
}

export default function MentorLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Checking access...</div>
      }
    >
      <MentorAccessGate>{children}</MentorAccessGate>
    </Suspense>
  );
}
