import { Suspense } from "react";
import { requireDashboardRole, normalizeRole } from "@/lib/dashboard-auth";
import { getUserData } from "@/lib/action/course";
import { getServerJwtToken } from "@/lib/jwt-server";
import MembersTable from "@/app/components/MembersTable";

export const metadata = {
  title: "Members & Roles | Admin Console",
  description:
    "Review every registered CPI ICT Hub account and change member roles.",
};

function normalizeUser(user) {
  const rawId =
    typeof user?._id === "object" && user._id?.$oid ? user._id.$oid : user?._id;

  return {
    id: rawId ? String(rawId) : "",
    name: user?.name || "",
    email: user?.email || "",
    role: normalizeRole(user?.role),
    studentId: user?.studentId || "",
    department: user?.department || "",
    semester: user?.semester || "",
    emailVerified: Boolean(user?.emailVerified),
    createdAt: user?.createdAt ? String(user.createdAt) : "",
  };
}

async function MembersContent() {
  const currentUser = await requireDashboardRole("admin");

  let users = [];
  let errorMessage = "";

  try {
    const token = await getServerJwtToken();
    users = await getUserData({ token });
  } catch (error) {
    errorMessage = error?.message || "Failed to load members from the API.";
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-sm text-rose-700"
      >
        <p className="font-semibold text-rose-800">Could not load members</p>
        <p className="mt-1">{errorMessage}</p>
        <p className="mt-2 text-rose-600">
          Make sure the Express API is running on port 5000.
        </p>
      </div>
    );
  }

  const members = (Array.isArray(users) ? users : [])
    .map(normalizeUser)
    .filter((member) => member.id);

  return (
    <MembersTable
      members={members}
      currentUserId={String(currentUser.id ?? currentUser._id ?? "")}
    />
  );
}

export default function MembersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
          Loading members...
        </div>
      }
    >
      <MembersContent />
    </Suspense>
  );
}
