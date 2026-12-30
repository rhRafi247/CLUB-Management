import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getProjectsData } from "@/lib/action/course";
import ProjectCard from "@/app/components/ProjectCard";

export const metadata = {
  title: "All Projects | Moderator Hub",
  description: "Manage student showcase projects on CPI ICT Hub.",
};

async function ProjectsList() {
  await io();
  let projects = [];
  let loadError = "";

  try {
    const data = await getProjectsData({ throwOnError: true });
    projects = (Array.isArray(data) ? data : []).map((project) => ({
      ...project,
      id: String(project?._id ?? project?.id ?? ""),
    }));
  } catch {
    loadError = "Could not load projects from the server.";
  }

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">
          All Projects
          {!loadError && (
            <span className="font-semibold text-slate-500">
              {" "}
              ({projects.length})
            </span>
          )}
        </h2>

        <Link
          href="/dashboard/moderator/add-project"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Project</span>
        </Link>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-xs">
          No projects found yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id || `project-${index}`}
              project={project}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function AllProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
          Loading projects...
        </div>
      }
    >
      <ProjectsList />
    </Suspense>
  );
}
