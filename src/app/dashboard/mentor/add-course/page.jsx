import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import AddCourseForm from "@/components/AddCourseForm";

export const metadata = {
  title: "Add Course | Mentor Hub",
  description: "Create a new CPI ICT Hub course track.",
};

async function AddCourseContent() {
  const user = await requireDashboardRole("mentor", "admin");
  return <AddCourseForm defaultInstructor={user.name || ""} />;
}

export default function AddCoursePage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-sm text-slate-500">
          Loading course form...
        </div>
      }
    >
      <AddCourseContent />
    </Suspense>
  );
}
