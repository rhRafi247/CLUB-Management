import { Suspense } from "react";
import ProjectsCatalog from "@/components/ProjectsCatalog";

export const metadata = {
  title: "Projects | CPI ICT Hub",
  description:
    "Explore student-built software, IoT, and open-source projects from CPI Polytechnic.",
};

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading projects...
        </div>
      }
    >
      <ProjectsCatalog />
    </Suspense>
  );
}
