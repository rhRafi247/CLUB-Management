import { headers } from "next/headers";
import { io } from "next/cache";
import { auth } from "@/lib/auth";
import { normalizeRole } from "@/lib/dashboard-auth";
import { signJwt } from "@/lib/jwt";
import { findLiveUserRecord, toIdString } from "@/lib/moderator-applications";

export const JWT_TTL_SECONDS = 900; // 15 minutes

export async function getServerJwtUser() {
  await io();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const liveUser = await findLiveUserRecord(session.user);
  const activeUser = liveUser ?? session.user;

  return {
    id: toIdString(activeUser?._id ?? activeUser?.id),
    email: String(activeUser?.email || "")
      .trim()
      .toLowerCase(),
    name: activeUser?.name ?? "",
    role: normalizeRole(activeUser?.role),
    studentId: activeUser?.studentId ?? "",
  };
}

export function issueUserJwt(user, expiresInSeconds = JWT_TTL_SECONDS) {
  return signJwt(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studentId: user.studentId,
    },
    expiresInSeconds
  );
}

export async function getServerJwtToken() {
  const user = await getServerJwtUser();
  if (!user) return null;
  return issueUserJwt(user);
}
