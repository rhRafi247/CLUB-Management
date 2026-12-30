import { Suspense } from "react";
import { headers } from "next/headers";
import { io } from "next/cache";
import CourseCatalog from "@/components/CourseCatalog";
import { auth } from "@/lib/auth";
import { getData } from "@/lib/action/course";
import { getUserAppliedCourseIds } from "@/lib/course-applications";

export const metadata = {
  title: "Courses | CPI ICT Hub",
  description:
    "Explore CPI ICT Hub courses and apply for upcoming technical cohorts.",
};

async function CourseCatalogLoader() {
  await io();
  const [courses, session] = await Promise.all([
    getData(),
    auth.api.getSession({ headers: await headers() }).catch(() => null),
  ]);

  const initialAppliedCourseIds = session?.user
    ? await getUserAppliedCourseIds({
        email: session.user.email,
        studentId: session.user.studentId,
      }).catch(() => [])
    : [];

  return (
    <Suspense>
      <CourseCatalog
        courses={courses}
        initialAppliedCourseIds={initialAppliedCourseIds}
        initialAuthenticated={Boolean(session?.user)}
      />
    </Suspense>
  );
}

export default function CoursePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading courses...
        </div>
      }
    >
      <CourseCatalogLoader />
    </Suspense>
  );
}
