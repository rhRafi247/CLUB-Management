import { Suspense } from "react";
import DashboardSidebar from "@/app/components/DashboardSidebar";
import { getDashboardUser, normalizeRole } from "@/lib/dashboard-auth";

async function DashboardShell({ children }) {
  const user = await getDashboardUser();
  const role = normalizeRole(user.role);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-50/70 lg:flex-row">
      <DashboardSidebar role={role} user={user} />
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50/70 p-8 text-sm text-slate-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
