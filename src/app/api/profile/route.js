import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_IMAGE_PATTERN =
  /^data:image\/(png|jpe?g|webp);base64,[a-z0-9+/=\s]+$/i;
const HTTP_IMAGE_PATTERN = /^https?:\/\/\S+$/i;
const MAX_IMAGE_LENGTH = 2 * 1024 * 1024;

function cleanString(value, maxLength) {
  if (typeof value !== "string") return undefined;
  return value.trim().slice(0, maxLength);
}

function toIsoString(value) {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
  }
  if (typeof value === "object" && value.$date) return String(value.$date);
  return "";
}

function serializeUser(user) {
  const rawId =
    typeof user?._id === "object" && user._id?.$oid ? user._id.$oid : user?._id;

  return {
    id: rawId ? String(rawId) : "",
    name: user?.name ?? "",
    email: user?.email ?? "",
    emailVerified: Boolean(user?.emailVerified),
    image: user?.image ?? "",
    role: user?.role ?? "student",
    studentId: user?.studentId ?? "",
    phone: user?.phone ?? "",
    department: user?.department ?? "",
    semester: user?.semester ?? "",
    createdAt: toIsoString(user?.createdAt),
    updatedAt: toIsoString(user?.updatedAt),
  };
}

export async function PUT(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }

  const name = cleanString(body?.name, 80);
  if (!name) {
    return Response.json({ message: "Name is required" }, { status: 400 });
  }

  const email = cleanString(body?.email, 254)?.toLowerCase() ?? "";
  if (!EMAIL_PATTERN.test(email)) {
    return Response.json(
      { message: "Enter a valid email address" },
      { status: 400 }
    );
  }

  const update = { name, email };

  for (const field of ["phone", "studentId", "department", "semester"]) {
    if (body?.[field] === undefined) continue;
    update[field] = cleanString(body[field], 80) ?? "";
  }

  if (body?.image !== undefined) {
    if (typeof body.image !== "string") {
      return Response.json(
        { message: "Invalid profile image" },
        { status: 400 }
      );
    }

    const image = body.image.trim();
    if (image.length > MAX_IMAGE_LENGTH) {
      return Response.json(
        { message: "Profile image is too large" },
        { status: 400 }
      );
    }

    if (
      image &&
      !DATA_IMAGE_PATTERN.test(image) &&
      !HTTP_IMAGE_PATTERN.test(image)
    ) {
      return Response.json(
        { message: "Invalid profile image" },
        { status: 400 }
      );
    }

    update.image = image;
  }

  const users = db.collection("user");
  const userId = String(session.user.id ?? "");
  const objectUserId = /^[0-9a-f]{24}$/i.test(userId)
    ? new ObjectId(userId)
    : null;

  if (email !== session.user.email) {
    const existing = await users.findOne({
      email,
      ...(objectUserId ? { _id: { $ne: objectUserId } } : {}),
    });

    if (existing) {
      return Response.json(
        { message: "This email is already in use" },
        { status: 409 }
      );
    }

    // A new address has not been verified yet.
    update.emailVerified = false;
  }

  const filter = objectUserId ? { _id: objectUserId } : { _id: userId };

  let updatedUser = await users.findOneAndUpdate(
    filter,
    { $set: { ...update, updatedAt: new Date() } },
    { returnDocument: "after", projection: { password: 0 } }
  );

  if (!updatedUser && session.user.email) {
    updatedUser = await users.findOneAndUpdate(
      { email: session.user.email },
      { $set: { ...update, updatedAt: new Date() } },
      { returnDocument: "after", projection: { password: 0 } }
    );
  }

  if (!updatedUser) {
    return Response.json({ message: "User not found" }, { status: 404 });
  }

  return Response.json({ user: serializeUser(updatedUser) });
}

export async function DELETE() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  const users = db.collection("user");
  const userId = String(session.user.id ?? "");
  const objectUserId = /^[0-9a-f]{24}$/i.test(userId)
    ? new ObjectId(userId)
    : null;
  const filter = objectUserId ? { _id: objectUserId } : { _id: userId };

  let existingUser = await users.findOne(filter, { projection: { _id: 1 } });
  if (!existingUser && session.user.email) {
    existingUser = await users.findOne(
      { email: session.user.email },
      { projection: { _id: 1 } }
    );
  }

  if (!existingUser) {
    return Response.json({ message: "User not found" }, { status: 404 });
  }

  const idCandidates = [
    existingUser._id,
    String(existingUser._id),
    ...(objectUserId ? [objectUserId] : []),
    ...(userId ? [userId] : []),
  ];

  await db
    .collection("session")
    .deleteMany({ userId: { $in: idCandidates } });
  await db
    .collection("account")
    .deleteMany({ userId: { $in: idCandidates } });

  const deleteResult = await users.deleteOne({ _id: existingUser._id });
  if (deleteResult.deletedCount === 0) {
    return Response.json({ message: "User not found" }, { status: 404 });
  }

  try {
    await auth.api.signOut({ headers: requestHeaders });
  } catch {
    // Session has already been removed from the database.
  }

  return Response.json({
    deleted: true,
    message: "Account deleted permanently.",
  });
}
