import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  getDashboardUser,
  normalizeRole,
  ROLE_HOME_PATH,
} from "@/lib/dashboard-auth";

async function DashboardRoleRedirect() {
  const user = await getDashboardUser();
  const role = normalizeRole(user.role);
  redirect(ROLE_HOME_PATH[role]);
}

export default function DashboardIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">
          Redirecting to your dashboard...
        </div>
      }
    >
      <DashboardRoleRedirect />
    </Suspense>
  );
}
