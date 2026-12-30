import { Suspense } from "react";
import { io } from "next/cache";
import ProjectsCatalog from "@/components/ProjectsCatalog";
import { getProjectsData } from "@/lib/action/course";

export const metadata = {
  title: "Projects | CPI ICT Hub",
  description:
    "Explore student-built software, IoT, and open-source projects from CPI Polytechnic.",
};

async function ProjectsCatalogLoader() {
  await io();
  const data = await getProjectsData();
  const projects = (Array.isArray(data) ? data : []).map((project) => ({
    ...project,
    // API documents carry a Mongo `_id`; ProjectsCatalog looks items up by `id`.
    id: String(project?._id ?? project?.id ?? ""),
  }));

  return (
    <Suspense>
      <ProjectsCatalog projects={projects} />
    </Suspense>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading projects...
        </div>
      }
    >
      <ProjectsCatalogLoader />
    </Suspense>
  );
}
