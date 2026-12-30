import { ObjectId } from "mongodb";
import { db } from "@/lib/auth";

export function toIdString(value) {
  if (!value) return "";
  if (typeof value === "object" && value.$oid) {
    return String(value.$oid);
  }
  return String(value).trim();
}

export function toIsoString(value) {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
  }
  if (typeof value === "object" && value.$date) {
    return String(value.$date);
  }
  return "";
}

export function toObjectIdIfValid(id) {
  const str = toIdString(id);
  return /^[0-9a-f]{24}$/i.test(str) ? new ObjectId(str) : null;
}

export function serializeModeratorApplication(doc) {
  return {
    id: toIdString(doc?._id),
    userId: toIdString(doc?.userId),
    name: doc?.name ?? "",
    email: doc?.email ?? "",
    image: doc?.image ?? "",
    studentId: doc?.studentId ?? "",
    department: doc?.department ?? "",
    semester: doc?.semester ?? "",
    phone: doc?.phone ?? "",
    expertise: doc?.expertise ?? "",
    experience: doc?.experience ?? "",
    motivation: doc?.motivation ?? "",
    portfolioUrl: doc?.portfolioUrl ?? "",
    status: doc?.status ?? "pending",
    adminNote: doc?.adminNote ?? "",
    reviewedBy: doc?.reviewedBy ?? "",
    reviewedAt: toIsoString(doc?.reviewedAt),
    createdAt: toIsoString(doc?.createdAt),
    updatedAt: toIsoString(doc?.updatedAt),
  };
}

export function buildUserQueryFilter({ userId, email }) {
  const conditions = [];
  const rawId = toIdString(userId);
  const objectId = toObjectIdIfValid(rawId);

  if (objectId) {
    conditions.push({ userId: objectId });
  }
  if (rawId) {
    conditions.push({ userId: rawId });
  }
  if (email) {
    conditions.push({ email: String(email).trim().toLowerCase() });
  }

  if (conditions.length === 0) return { _id: null };
  return conditions.length === 1 ? conditions[0] : { $or: conditions };
}

export async function findLiveUserRecord(user) {
  const users = db.collection("user");
  const rawId = toIdString(user?.id ?? user?._id);
  const objectId = toObjectIdIfValid(rawId);

  if (objectId) {
    const found = await users.findOne(
      { _id: objectId },
      { projection: { password: 0 } }
    );
    if (found) return found;
  }

  if (rawId) {
    const found = await users.findOne(
      { _id: rawId },
      { projection: { password: 0 } }
    );
    if (found) return found;
  }

  if (user?.email) {
    return users.findOne(
      { email: String(user.email).trim().toLowerCase() },
      { projection: { password: 0 } }
    );
  }

  return null;
}

export async function getStudentModeratorApplications(user) {
  const filter = buildUserQueryFilter({
    userId: user?.id ?? user?._id,
    email: user?.email,
  });

  const docs = await db
    .collection("moderatorApplications")
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();

  return docs.map(serializeModeratorApplication);
}

export async function getAllModeratorApplications() {
  const docs = await db
    .collection("moderatorApplications")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  return docs.map(serializeModeratorApplication);
}
