import { Suspense } from "react";
import CourseEnrolledStudents from "@/components/CourseEnrolledStudents";

export const metadata = {
  title: "Enrolled Students | Moderator Hub",
  description: "View and manage students enrolled in a running course.",
};

export default function CourseEnrolledStudentsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
          Loading enrolled students...
        </div>
      }
    >
      <CourseEnrolledStudents />
    </Suspense>
  );
}
