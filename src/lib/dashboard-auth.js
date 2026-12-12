import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const ROLE_HOME_PATH = {
  student: "/dashboard/student",
  mentor: "/dashboard/mentor",
  admin: "/dashboard/admin",
};

export function normalizeRole(role) {
  if (typeof role === "string" && ROLE_HOME_PATH[role]) {
    return role;
  }
  return "student";
}

export async function getDashboardUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  return session.user;
}

export async function requireDashboardRole(expectedRole) {
  const user = await getDashboardUser();
  const role = normalizeRole(user.role);

  if (role !== expectedRole) {
    redirect(ROLE_HOME_PATH[role]);
  }

  return user;
}
