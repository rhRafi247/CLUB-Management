"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  FolderGit2,
  Plus,
  Rocket,
  Search,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ProjectCard from "@/app/components/ProjectCard";
import AddProjectDialog from "@/app/components/AddProjectDialog";

export default function StudentMyProjects({
  studentName = "",
  studentEmail = "",
  studentId = "",
  studentSemester = "",
  projects = [],
  loadError = "",
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [justPublished, setJustPublished] = useState(false);

  const productionCount = projects.filter(
    (item) => item.status === "Production"
  ).length;
  const openAndProtoCount = projects.filter(
    (item) => item.status === "Open Source" || item.status === "Prototype"
  ).length;

  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((item) => {
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;

    const matchesQuery =
      !query ||
      item.title?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.tags?.some((tag) => tag.toLowerCase().includes(query));

    return matchesStatus && matchesQuery;
  });

  const filterTabs = [
    { key: "all", label: "All", count: projects.length },
    { key: "Production", label: "Production", count: productionCount },
    {
      key: "Open Source",
      label: "Open Source",
      count: projects.filter((item) => item.status === "Open Source").length,
    },
    {
      key: "Prototype",
      label: "Prototype",
      count: projects.filter((item) => item.status === "Prototype").length,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <FolderGit2 className="size-3.5" aria-hidden="true" />
            <span>Student LMS • My Projects</span>
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {studentName ? `${studentName}, showcase ` : "Showcase "}
            your software, IoT, and open-source builds to the club.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/projects"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
          >
            <span>Public Showcase</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>

          <AddProjectDialog
            studentName={studentName}
            studentEmail={studentEmail}
            studentId={studentId}
            studentSemester={studentSemester}
            onCreated={() => setJustPublished(true)}
          />
        </div>
      </div>

      {justPublished && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>Your project has been published successfully!</span>
          </span>
          <button
            type="button"
            onClick={() => setJustPublished(false)}
            className="font-semibold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Total Projects
            </p>
            <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <FolderGit2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {projects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Production / Live
            </p>
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Rocket className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {productionCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Open Source &amp; Prototypes
            </p>
            <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Code2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {openAndProtoCount}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] leading-none",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or tech stack..."
            aria-label="Search my projects"
            className="h-9 w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Error / Empty / Projects Grid */}
      {loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {loadError}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-xs">
          <Sparkles
            className="mx-auto size-10 text-slate-300"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            No projects published yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            Add your first software, IoT, or robotics project to feature it in
            your profile and the CPI ICT Hub showcase.
          </p>
          <div className="mt-5 flex justify-center">
            <AddProjectDialog
              studentName={studentName}
              studentEmail={studentEmail}
              studentId={studentId}
              studentSemester={studentSemester}
              onCreated={() => setJustPublished(true)}
              trigger={
                <button
                  type="button"
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Add Your First Project</span>
                </button>
              }
            />
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">
            No matching projects found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try switching the status tab or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
            }}
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id || `student-project-${index}`}
              project={project}
            />
          ))}
        </div>
      )}
    </section>
  );
}
