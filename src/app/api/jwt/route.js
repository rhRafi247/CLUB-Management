import { cookies } from "next/headers";
import { JWT_COOKIE_NAME } from "@/lib/jwt";
import {
  getServerJwtUser,
  issueUserJwt,
  JWT_TTL_SECONDS,
} from "@/lib/jwt-server";

export async function GET() {
  const user = await getServerJwtUser();
  if (!user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  const token = issueUserJwt(user, JWT_TTL_SECONDS);
  const expiresAt = Date.now() + JWT_TTL_SECONDS * 1000;

  const cookieStore = await cookies();
  cookieStore.set(JWT_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: JWT_TTL_SECONDS,
  });

  return Response.json({ token, expiresAt, user });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(JWT_COOKIE_NAME);
  return Response.json({ cleared: true });
}
