import { Suspense } from "react";
import { io } from "next/cache";
import StudentMyProjects from "@/components/StudentMyProjects";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getProjectsData } from "@/lib/action/course";

export const metadata = {
  title: "My Projects | Student LMS",
  description:
    "Publish, edit, and manage your student projects on CPI ICT Hub.",
};

function belongsToStudent(project, { email, studentId, name }) {
  const projectEmail = String(project?.authorEmail || "")
    .trim()
    .toLowerCase();
  const projectStudentId = String(project?.studentId || "").trim();
  const projectAuthor = String(project?.author || "")
    .trim()
    .toLowerCase();

  if (email && projectEmail && projectEmail === email) {
    return true;
  }
  if (studentId && projectStudentId && projectStudentId === studentId) {
    return true;
  }
  if (name && projectAuthor && projectAuthor.includes(name)) {
    return true;
  }
  return false;
}

async function MyProjectsLoader() {
  await io();
  const user = await getDashboardUser();

  const normalizedEmail = String(user?.email || "")
    .trim()
    .toLowerCase();
  const userStudentId = String(user?.studentId || "").trim();
  const normalizedName = String(user?.name || "")
    .trim()
    .toLowerCase();

  let projects = [];
  let loadError = "";

  try {
    const allProjects = await getProjectsData({ throwOnError: true });
    projects = (Array.isArray(allProjects) ? allProjects : [])
      .filter((project) =>
        belongsToStudent(project, {
          email: normalizedEmail,
          studentId: userStudentId,
          name: normalizedName,
        })
      )
      .map((project) => ({
        ...project,
        id: String(project?._id ?? project?.id ?? ""),
        createdAt: project?.createdAt ? String(project.createdAt) : null,
      }));
  } catch {
    loadError = "Could not load your projects from the server.";
  }

  return (
    <StudentMyProjects
      studentName={user?.name || ""}
      studentEmail={user?.email || ""}
      studentId={user?.studentId || ""}
      studentSemester={user?.semester || ""}
      projects={projects}
      loadError={loadError}
    />
  );
}

export default function MyProjectsPage() {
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
      <MyProjectsLoader />
    </Suspense>
  );
}
