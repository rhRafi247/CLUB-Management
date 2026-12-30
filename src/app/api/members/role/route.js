import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";
import { normalizeRole } from "@/lib/dashboard-auth";
import { findLiveUserRecord } from "@/lib/moderator-applications";

const ALLOWED_USER_ROLES = new Set(["student", "moderator", "admin"]);

export async function PUT(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  const liveAdmin = await findLiveUserRecord(session.user);
  if (normalizeRole(liveAdmin?.role ?? session.user.role) !== "admin") {
    return Response.json(
      { message: "Only admins can update member roles." },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }

  const userId = String(body?.userId ?? "").trim();
  const role = String(body?.role ?? "").trim();

  if (!userId) {
    return Response.json({ message: "User ID is required" }, { status: 400 });
  }

  if (!ALLOWED_USER_ROLES.has(role)) {
    return Response.json({ message: "Invalid role" }, { status: 400 });
  }

  const users = db.collection("user");
  const filter = ObjectId.isValid(userId)
    ? { _id: new ObjectId(userId) }
    : { _id: userId };

  const updated = await users.findOneAndUpdate(
    filter,
    { $set: { role, updatedAt: new Date() } },
    { returnDocument: "after", projection: { password: 0 } }
  );

  if (!updated) {
    return Response.json({ message: "User not found" }, { status: 404 });
  }

  return Response.json({ user: updated });
}
