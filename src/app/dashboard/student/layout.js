import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";

async function StudentAccessGate({ children }) {
  await requireDashboardRole("student");
  return children;
}

export default function StudentLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Checking access...</div>
      }
    >
      <StudentAccessGate>{children}</StudentAccessGate>
    </Suspense>
  );
}
