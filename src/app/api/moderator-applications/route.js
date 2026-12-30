import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";
import { normalizeRole } from "@/lib/dashboard-auth";
import {
  buildUserQueryFilter,
  findLiveUserRecord,
  getAllModeratorApplications,
  getStudentModeratorApplications,
  serializeModeratorApplication,
  toIdString,
  toObjectIdIfValid,
} from "@/lib/moderator-applications";

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  const liveUser = await findLiveUserRecord(session.user);
  const role = normalizeRole(liveUser?.role ?? session.user.role);

  if (role === "admin") {
    const applications = await getAllModeratorApplications();
    return Response.json({ applications });
  }

  const applications = await getStudentModeratorApplications(
    liveUser ?? session.user
  );
  return Response.json({
    application: applications[0] ?? null,
    applications,
  });
}

export async function POST(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  const liveUser = await findLiveUserRecord(session.user);
  const activeUser = liveUser ?? session.user;
  const currentRole = normalizeRole(activeUser?.role);

  if (currentRole !== "student") {
    return Response.json(
      { message: "Only student accounts can apply to become a moderator." },
      { status: 400 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }

  const motivation = cleanText(body?.motivation, 1000);

  if (motivation.length < 15) {
    return Response.json(
      {
        message:
          "Please share why you want to become a moderator (at least 15 characters).",
      },
      { status: 400 }
    );
  }

  const applicationsCollection = db.collection("moderatorApplications");
  const applicantUserId = toIdString(activeUser?._id ?? activeUser?.id);
  const applicantEmail = cleanText(activeUser?.email, 254).toLowerCase();

  const existingPending = await applicationsCollection.findOne({
    ...buildUserQueryFilter({ userId: applicantUserId, email: applicantEmail }),
    status: "pending",
  });

  if (existingPending) {
    return Response.json(
      { message: "You already have a pending moderator application." },
      { status: 409 }
    );
  }

  const now = new Date();
  const doc = {
    userId: applicantUserId,
    name: cleanText(activeUser?.name, 80) || "Student",
    email: applicantEmail,
    image: typeof activeUser?.image === "string" ? activeUser.image : "",
    studentId: cleanText(activeUser?.studentId, 80),
    department: cleanText(activeUser?.department, 80),
    semester: cleanText(activeUser?.semester, 80),
    phone: cleanText(activeUser?.phone, 80),
    motivation,
    status: "pending",
    adminNote: "",
    reviewedBy: "",
    reviewedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  const insertResult = await applicationsCollection.insertOne(doc);
  const created = { ...doc, _id: insertResult.insertedId };

  return Response.json(
    {
      application: serializeModeratorApplication(created),
      message: "Moderator application submitted successfully.",
    },
    { status: 201 }
  );
}

export async function PATCH(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  const liveAdmin = await findLiveUserRecord(session.user);
  const role = normalizeRole(liveAdmin?.role ?? session.user.role);

  if (role !== "admin") {
    return Response.json(
      { message: "Only admins can review moderator applications." },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }

  const id = cleanText(body?.id, 64);
  const action = cleanText(body?.action, 20).toLowerCase();
  const adminNote = cleanText(body?.adminNote, 400);

  if (!ObjectId.isValid(id)) {
    return Response.json(
      { message: "Invalid application ID." },
      { status: 400 }
    );
  }

  if (action !== "approve" && action !== "reject") {
    return Response.json(
      { message: "Action must be approve or reject." },
      { status: 400 }
    );
  }

  const applicationsCollection = db.collection("moderatorApplications");
  const applicationId = new ObjectId(id);
  const existingApp = await applicationsCollection.findOne({
    _id: applicationId,
  });

  if (!existingApp) {
    return Response.json(
      { message: "Moderator application not found." },
      { status: 404 }
    );
  }

  if (existingApp.status !== "pending") {
    return Response.json(
      { message: "This application has already been reviewed." },
      { status: 409 }
    );
  }

  const now = new Date();
  const usersCollection = db.collection("user");

  if (action === "approve") {
    const targetObjectId = toObjectIdIfValid(existingApp.userId);
    const targetIdStr = toIdString(existingApp.userId);

    let updatedUser = null;
    if (targetObjectId) {
      updatedUser = await usersCollection.findOneAndUpdate(
        { _id: targetObjectId },
        { $set: { role: "moderator", updatedAt: now } },
        { returnDocument: "after", projection: { _id: 1, role: 1 } }
      );
    }

    if (!updatedUser && targetIdStr) {
      updatedUser = await usersCollection.findOneAndUpdate(
        { _id: targetIdStr },
        { $set: { role: "moderator", updatedAt: now } },
        { returnDocument: "after", projection: { _id: 1, role: 1 } }
      );
    }

    if (!updatedUser && existingApp.email) {
      updatedUser = await usersCollection.findOneAndUpdate(
        { email: String(existingApp.email).trim().toLowerCase() },
        { $set: { role: "moderator", updatedAt: now } },
        { returnDocument: "after", projection: { _id: 1, role: 1 } }
      );
    }

    if (!updatedUser) {
      return Response.json(
        { message: "Applicant account no longer exists." },
        { status: 404 }
      );
    }
  }

  const nextStatus = action === "approve" ? "approved" : "rejected";
  const reviewerName =
    cleanText(liveAdmin?.name ?? session.user.name, 80) ||
    cleanText(liveAdmin?.email ?? session.user.email, 120) ||
    "Admin";

  const updatedApplication = await applicationsCollection.findOneAndUpdate(
    { _id: applicationId },
    {
      $set: {
        status: nextStatus,
        adminNote,
        reviewedBy: reviewerName,
        reviewedAt: now,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  );

  return Response.json({
    application: serializeModeratorApplication(updatedApplication),
    message:
      action === "approve"
        ? `${existingApp.name || "Student"} has been approved as a Moderator.`
        : "Moderator application rejected.",
  });
}
