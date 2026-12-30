import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";

async function AdminAccessGate({ children }) {
  await requireDashboardRole("admin");
  return children;
}

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Checking access...</div>
      }
    >
      <AdminAccessGate>{children}</AdminAccessGate>
    </Suspense>
  );
}
