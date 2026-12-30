import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";
import {
  getUserAppliedCourseIds,
  hasUserAppliedToCourse,
  normalizeCourseId,
} from "@/lib/course-applications";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ appliedCourseIds: [] });
  }

  const appliedCourseIds = await getUserAppliedCourseIds({
    email: session.user.email,
    studentId: session.user.studentId,
  });

  return Response.json({ appliedCourseIds });
}

export async function POST(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json(
      { message: "Please sign in to apply for a course." },
      { status: 401 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }

  const courseId = normalizeCourseId(body?.courseId);
  if (!courseId) {
    return Response.json(
      { message: "Course ID is required." },
      { status: 400 }
    );
  }

  const finalEmail = String(session.user.email || "")
    .trim()
    .toLowerCase();
  const finalStudentId = String(
    body?.studentId || session.user.studentId || ""
  ).trim();

  if (!finalEmail) {
    return Response.json(
      { message: "Email address is required." },
      { status: 400 }
    );
  }

  if (ObjectId.isValid(courseId)) {
    const course = await db
      .collection("courses")
      .findOne({ _id: new ObjectId(courseId) });

    if (
      course &&
      course.seatsLeft !== undefined &&
      course.seatsLeft !== null &&
      course.seatsLeft !== "" &&
      Number.isFinite(Number(course.seatsLeft)) &&
      Number(course.seatsLeft) <= 0
    ) {
      return Response.json(
        { message: "No seats left for this course." },
        { status: 400 }
      );
    }
  }

  const alreadyApplied = await hasUserAppliedToCourse({
    courseId,
    email: finalEmail,
    studentId: finalStudentId,
  });

  if (alreadyApplied) {
    return Response.json(
      { message: "You have already applied for this course." },
      { status: 409 }
    );
  }

  const applicationDoc = {
    ...body,
    courseId,
    email: finalEmail,
    studentId: finalStudentId,
    status: body?.status || "pending",
    appliedAt: new Date(),
  };

  const result = await db
    .collection("courseApplication")
    .insertOne(applicationDoc);

  return Response.json(
    {
      insertedId: result.insertedId,
      acknowledged: result.acknowledged,
      courseId,
    },
    { status: 201 }
  );
}
