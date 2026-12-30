import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/lib/auth";

export const ROLE_HOME_PATH = {
  student: "/dashboard/student/overview",
  moderator: "/dashboard/moderator/overview",
  admin: "/dashboard/admin/overview",
};

export function normalizeRole(role) {
  if (role === "mentor") return "moderator";
  if (typeof role === "string" && ROLE_HOME_PATH[role]) {
    return role;
  }
  return "student";
}

export async function getDashboardUser() {
  // better-auth reads new Date() internally (session expiry checks). With
  // cacheComponents + partial prefetching, headers() alone doesn't keep that
  // out of the prerendered shell — io() defers everything after it to request
  // time (no-op during real requests). The dashboard layout already wraps
  // this in <Suspense>.
  await io();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  return session.user;
}

export async function requireDashboardRole(...expectedRoles) {
  const allowedRoles = expectedRoles.flat();
  const user = await getDashboardUser();
  const role = normalizeRole(user.role);

  // Admin inherits every moderator capability, so moderator pages pass
  // requireDashboardRole("moderator", "admin").
  if (!allowedRoles.includes(role)) {
    redirect(ROLE_HOME_PATH[role]);
  }

  return user;
}
