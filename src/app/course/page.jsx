import { Suspense } from "react";
import CourseCatalog from "@/components/CourseCatalog";
import { getData } from "@/lib/action/course";

export const metadata = {
  title: "Courses | CPI ICT Hub",
  description:
    "Explore CPI ICT Hub courses and apply for upcoming technical cohorts.",
};

async function CourseCatalogLoader() {
  const courses = await getData();
  return <Suspense><CourseCatalog courses={courses} /></Suspense>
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
