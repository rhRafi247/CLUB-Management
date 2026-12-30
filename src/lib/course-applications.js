import { ObjectId } from "mongodb";
import { db } from "@/lib/auth";

export function normalizeCourseId(value) {
  if (!value) return "";
  if (typeof value === "object") {
    if (value.$oid) return String(value.$oid).trim();
    if (value._id) return normalizeCourseId(value._id);
  }
  return String(value).trim();
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildIdentityConditions({ email, studentId }) {
  const conditions = [];
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const normalizedStudentId = String(studentId || "").trim();

  if (normalizedEmail) {
    conditions.push({
      email: new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i"),
    });
  }
  if (normalizedStudentId) {
    conditions.push({ studentId: normalizedStudentId });
  }

  return conditions;
}

export async function getUserAppliedCourseIds({ email, studentId }) {
  const conditions = buildIdentityConditions({ email, studentId });
  if (conditions.length === 0) return [];

  const filter = conditions.length === 1 ? conditions[0] : { $or: conditions };
  const projection = { courseId: 1 };

  const [applications, enrolled] = await Promise.all([
    db.collection("courseApplication").find(filter, { projection }).toArray(),
    db.collection("selectedStudent").find(filter, { projection }).toArray(),
  ]);

  const ids = new Set();
  for (const item of [...applications, ...enrolled]) {
    const id = normalizeCourseId(item?.courseId);
    if (id) ids.add(id);
  }

  return Array.from(ids);
}

export async function hasUserAppliedToCourse({ courseId, email, studentId }) {
  const normalizedCourseId = normalizeCourseId(courseId);
  if (!normalizedCourseId) return false;

  const identityConditions = buildIdentityConditions({ email, studentId });
  if (identityConditions.length === 0) return false;

  const courseFilters = [{ courseId: normalizedCourseId }];
  if (ObjectId.isValid(normalizedCourseId)) {
    courseFilters.push({ courseId: new ObjectId(normalizedCourseId) });
  }

  const query = {
    $and: [
      courseFilters.length === 1 ? courseFilters[0] : { $or: courseFilters },
      identityConditions.length === 1
        ? identityConditions[0]
        : { $or: identityConditions },
    ],
  };

  const [existingApp, existingEnrolled] = await Promise.all([
    db
      .collection("courseApplication")
      .findOne(query, { projection: { _id: 1 } }),
    db.collection("selectedStudent").findOne(query, { projection: { _id: 1 } }),
  ]);

  return Boolean(existingApp || existingEnrolled);
}
