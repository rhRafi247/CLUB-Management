import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import { getStudentModeratorApplications } from "@/lib/moderator-applications";
import ModeratorApplicationForm from "@/app/components/ModeratorApplicationForm";

export const metadata = {
  title: "Become a Moderator | Student LMS",
  description:
    "Apply to upgrade your CPI ICT Hub student account to Moderator for admin approval.",
};

async function BecomeModeratorContent() {
  const user = await requireDashboardRole("student");
  const applications = await getStudentModeratorApplications(user);

  const plainUser = {
    id: String(user?.id ?? user?._id ?? ""),
    name: user?.name ?? "",
    email: user?.email ?? "",
    studentId: user?.studentId ?? "",
    department: user?.department ?? "",
    semester: user?.semester ?? "",
  };

  return (
    <ModeratorApplicationForm
      user={plainUser}
      initialApplications={applications}
    />
  );
}

export default function BecomeModeratorPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="h-44 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
        </div>
      }
    >
      <BecomeModeratorContent />
    </Suspense>
  );
}
