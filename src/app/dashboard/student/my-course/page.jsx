import { Suspense } from "react";
import { io } from "next/cache";
import StudentMyCourses from "@/components/StudentMyCourses";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getServerJwtToken } from "@/lib/jwt-server";
import {
  courseApplicationGet,
  getCompletedCourses,
  getData,
  selectedStudent,
} from "@/lib/action/course";

export const metadata = {
  title: "My Courses | Student LMS",
  description:
    "View your enrolled CPI ICT Hub courses, pending applications, and completed tracks.",
};

function extractId(idOrObj) {
  if (!idOrObj) return "";
  if (typeof idOrObj === "object" && idOrObj.$oid) {
    return String(idOrObj.$oid);
  }
  return String(idOrObj).trim();
}

function serializeDate(value) {
  if (!value) return null;
  if (typeof value === "object" && value.$date) return String(value.$date);
  return String(value);
}

function matchesStudent(record, normalizedEmail, studentId) {
  const recEmail = String(record?.email || "")
    .trim()
    .toLowerCase();
  const recStudentId = String(record?.studentId || "").trim();

  if (normalizedEmail && recEmail && recEmail === normalizedEmail) {
    return true;
  }
  if (studentId && recStudentId && recStudentId === studentId) {
    return true;
  }
  return false;
}

async function MyCourseLoader() {
  await io();
  const user = await getDashboardUser();

  const normalizedEmail = String(user?.email || "")
    .trim()
    .toLowerCase();
  const userStudentId = String(user?.studentId || "").trim();

  let loadError = "";
  let enrolledRecords = [];
  let pendingRecords = [];
  let runningCourses = [];
  let completedCourses = [];

  try {
    const token = await getServerJwtToken();
    const [selectedRes, applicationsRes, coursesRes, completedRes] =
      await Promise.all([
        selectedStudent({ token }),
        courseApplicationGet({ token }),
        getData({ throwOnError: true }),
        getCompletedCourses(),
      ]);

    enrolledRecords = Array.isArray(selectedRes) ? selectedRes : [];
    pendingRecords = Array.isArray(applicationsRes) ? applicationsRes : [];
    runningCourses = Array.isArray(coursesRes) ? coursesRes : [];
    completedCourses = Array.isArray(completedRes) ? completedRes : [];
  } catch {
    loadError = "Could not load your courses from the server.";
  }

  const runningById = new Map();
  for (const course of runningCourses) {
    const id = extractId(course?._id ?? course?.id);
    if (id) runningById.set(id, course);
  }

  const completedById = new Map();
  for (const course of completedCourses) {
    const originalId = extractId(course?.originalCourseId);
    const id = extractId(course?._id ?? course?.id);
    if (originalId) completedById.set(originalId, course);
    if (id) completedById.set(id, course);
  }

  const mergedCourses = [];

  for (const record of enrolledRecords) {
    if (!matchesStudent(record, normalizedEmail, userStudentId)) continue;
    const courseId = extractId(record?.courseId);
    const runningMatch = courseId ? runningById.get(courseId) : null;
    const completedMatch = courseId ? completedById.get(courseId) : null;
    const matchedCourse = runningMatch || completedMatch || null;
    const isCompleted = !runningMatch && Boolean(completedMatch);

    mergedCourses.push({
      recordId: extractId(record?._id ?? record?.id),
      courseId,
      enrollmentStatus: isCompleted ? "completed" : "enrolled",
      title: matchedCourse?.title || record?.courseTitle || "Untitled Course",
      category: matchedCourse?.category || "Course",
      level: matchedCourse?.level || "",
      description: matchedCourse?.description || "",
      imageSrc: matchedCourse?.imageSrc || "",
      imageAlt: matchedCourse?.imageAlt || matchedCourse?.title || "",
      duration: matchedCourse?.duration || "",
      schedule: matchedCourse?.schedule || "",
      instructor: matchedCourse?.instructor || "",
      topics: Array.isArray(matchedCourse?.topics) ? matchedCourse.topics : [],
      details: Array.isArray(matchedCourse?.details)
        ? matchedCourse.details
        : [],
      studentId: record?.studentId || "",
      department: record?.department || "",
      semester: record?.semester || "",
      actionDate: isCompleted
        ? serializeDate(completedMatch?.completedAt || record?.selectedAt)
        : serializeDate(record?.selectedAt || record?.appliedAt),
    });
  }

  for (const record of pendingRecords) {
    if (!matchesStudent(record, normalizedEmail, userStudentId)) continue;
    const courseId = extractId(record?.courseId);
    const matchedCourse =
      (courseId && runningById.get(courseId)) ||
      (courseId && completedById.get(courseId)) ||
      null;

    mergedCourses.push({
      recordId: extractId(record?._id ?? record?.id),
      courseId,
      enrollmentStatus: "pending",
      title: matchedCourse?.title || record?.courseTitle || "Untitled Course",
      category: matchedCourse?.category || "Course",
      level: matchedCourse?.level || "",
      description: matchedCourse?.description || "",
      imageSrc: matchedCourse?.imageSrc || "",
      imageAlt: matchedCourse?.imageAlt || matchedCourse?.title || "",
      duration: matchedCourse?.duration || "",
      schedule: matchedCourse?.schedule || "",
      instructor: matchedCourse?.instructor || "",
      topics: Array.isArray(matchedCourse?.topics) ? matchedCourse.topics : [],
      details: Array.isArray(matchedCourse?.details)
        ? matchedCourse.details
        : [],
      studentId: record?.studentId || "",
      department: record?.department || "",
      semester: record?.semester || "",
      actionDate: serializeDate(record?.appliedAt),
    });
  }

  return (
    <StudentMyCourses
      studentName={user?.name || ""}
      courses={mergedCourses}
      loadError={loadError}
    />
  );
}

export default function MyCoursePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-4 py-6">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200/70" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100/80"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100/80"
              />
            ))}
          </div>
        </div>
      }
    >
      <MyCourseLoader />
    </Suspense>
  );
}
