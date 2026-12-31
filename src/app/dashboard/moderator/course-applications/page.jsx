import { Suspense } from "react";
import { io } from "next/cache";
import { courseApplicationGet } from "@/lib/action/course";
import { getServerJwtToken } from "@/lib/jwt-server";
import ApplicationCard from "@/app/components/ApplicationCard";


async function ApplicationsData() {
  await io();
  const token = await getServerJwtToken();
  let applications = [];
  let loadError = "";

  try {
    const rawApplications = await courseApplicationGet({ token });
    applications = Array.isArray(rawApplications)
      ? rawApplications.map((item) => ({
          ...item,
          _id:
            typeof item._id === "object" && item._id?.$oid
              ? item._id.$oid
              : String(item._id ?? ""),
          appliedAt: item.appliedAt ? String(item.appliedAt) : null,
        }))
      : [];
  } catch (error) {
    loadError =
      error instanceof Error && error.message
        ? error.message
        : "Could not load course applications from the API server.";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Course Applications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review student applications submitted for courses and cohorts.
          </p>
        </div>

        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-800">
          Total: {applications.length}
        </span>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-sm text-rose-700"
        >
          <p className="font-semibold text-rose-800">
            Could not load course applications
          </p>
          <p className="mt-1">{loadError}</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">
            No applications found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Submitted student course applications will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {applications.map((application, index) => (
            <ApplicationCard
              key={application._id || `${application.studentId}-${index}`}
              application={application}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CourseApplication() {
  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100/70"
              />
            ))}
          </div>
        }
      >
        <ApplicationsData />
      </Suspense>
    </section>
  );
}