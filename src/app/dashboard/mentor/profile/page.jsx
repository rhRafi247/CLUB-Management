import { Suspense } from "react";
import { getDashboardUser, normalizeRole } from "@/lib/dashboard-auth";
import ProfileForm from "@/app/components/ProfileForm";

export const metadata = {
  title: "Profile | CPI ICT Hub",
  description: "View and edit your CPI ICT Hub profile details.",
};

function toIsoString(value) {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  if (typeof value === "object" && value.$date) return String(value.$date);
  return "";
}

function toPlainUser(user) {
  return {
    id: String(user?.id ?? user?._id ?? ""),
    name: user?.name ?? "",
    email: user?.email ?? "",
    emailVerified: Boolean(user?.emailVerified),
    image: user?.image ?? "",
    role: normalizeRole(user?.role),
    studentId: user?.studentId ?? "",
    phone: user?.phone ?? "",
    department: user?.department ?? "",
    semester: user?.semester ?? "",
    createdAt: toIsoString(user?.createdAt),
    updatedAt: toIsoString(user?.updatedAt),
  };
}

async function ProfileContent() {
  const user = await getDashboardUser();
  return <ProfileForm user={toPlainUser(user)} />;
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="h-44 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
