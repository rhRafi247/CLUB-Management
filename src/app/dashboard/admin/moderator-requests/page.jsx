import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import { getAllModeratorApplications } from "@/lib/moderator-applications";
import ModeratorApplicationsManager from "@/app/components/ModeratorApplicationsManager";

export const metadata = {
  title: "Moderator Applications | Admin Console",
  description:
    "Review and approve student applications to upgrade their role to Moderator.",
};

async function ModeratorRequestsContent() {
  await requireDashboardRole("admin");
  const applications = await getAllModeratorApplications();

  return <ModeratorApplicationsManager initialApplications={applications} />;
}

export default function ModeratorRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
        </div>
      }
    >
      <ModeratorRequestsContent />
    </Suspense>
  );
}
