"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  GraduationCap,
  Hourglass,
  Search,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_META = {
  enrolled: {
    label: "Enrolled",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  pending: {
    label: "Pending Approval",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  completed: {
    label: "Completed",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
};

const LEVEL_STYLES = {
  Beginner: "bg-cyan-100/80 text-cyan-900",
  Intermediate: "bg-orange-100/80 text-orange-900",
  Advanced: "bg-rose-100/80 text-rose-900",
};

function formatDisplayDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function StudentMyCourses({
  studentName = "",
  courses = [],
  loadError = "",
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeCourse, setActiveCourse] = useState(null);

  useEffect(() => {
    if (!activeCourse) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveCourse(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCourse]);

  const enrolledCount = courses.filter(
    (item) => item.enrollmentStatus === "enrolled"
  ).length;
  const pendingCount = courses.filter(
    (item) => item.enrollmentStatus === "pending"
  ).length;
  const completedCount = courses.filter(
    (item) => item.enrollmentStatus === "completed"
  ).length;

  const query = searchQuery.trim().toLowerCase();
  const filteredCourses = courses.filter((item) => {
    const matchesStatus =
      statusFilter === "all" || item.enrollmentStatus === statusFilter;

    const matchesQuery =
      !query ||
      item.title?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query) ||
      item.instructor?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.topics?.some((topic) => topic.toLowerCase().includes(query));

    return matchesStatus && matchesQuery;
  });

  const filterTabs = [
    { key: "all", label: "All", count: courses.length },
    { key: "enrolled", label: "Enrolled", count: enrolledCount },
    { key: "pending", label: "Pending", count: pendingCount },
    { key: "completed", label: "Completed", count: completedCount },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <GraduationCap className="size-3.5" aria-hidden="true" />
            <span>Student LMS • My Courses</span>
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Courses
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {studentName ? `Welcome back, ${studentName}. ` : ""}
            Track your enrolled cohorts, pending applications, and completed
            tracks.
          </p>
        </div>

        <Link
          href="/course"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Compass className="size-4" aria-hidden="true" />
          <span>Browse Courses</span>
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Active Enrolled
            </p>
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileCheck2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {enrolledCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Pending Applications
            </p>
            <span className="flex size-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Hourglass className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Completed Courses
            </p>
            <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Award className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {completedCount}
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
            placeholder="Search courses or instructors..."
            aria-label="Search my courses"
            className="h-9 w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Error / Empty / Course Grid */}
      {loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {loadError}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-xs">
          <BookOpen
            className="mx-auto size-10 text-slate-300"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            You haven&apos;t enrolled in any courses yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
            Explore our hands-on tracks and apply for an upcoming cohort. Your
            pending applications and confirmed courses will show up here.
          </p>
          <Link
            href="/course"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
          >
            <Compass className="size-4" aria-hidden="true" />
            <span>Explore Courses</span>
          </Link>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">
            No matching courses found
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course, index) => {
            const statusInfo =
              STATUS_META[course.enrollmentStatus] ?? STATUS_META.enrolled;
            const levelClass =
              LEVEL_STYLES[course.level] ?? "bg-slate-100 text-slate-700";

            return (
              <article
                key={course.recordId || `${course.courseId}-${index}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                {course.imageSrc ? (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={course.imageSrc}
                      alt={course.imageAlt || course.title || "Course cover"}
                      className="size-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {course.category && (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          {course.category}
                        </span>
                      )}
                      {course.level && (
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            levelClass
                          )}
                        >
                          {course.level}
                        </span>
                      )}
                    </div>

                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                        statusInfo.badgeClass
                      )}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg leading-snug font-bold text-slate-900">
                    {course.title || "Untitled Course"}
                  </h2>

                  {course.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {course.description}
                    </p>
                  )}

                  {course.topics?.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {course.topics.slice(0, 4).map((topic, topicIdx) => (
                        <span
                          key={`${topic}-${topicIdx}`}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto space-y-1.5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                    {course.instructor && (
                      <p className="inline-flex items-center gap-1.5">
                        <User
                          className="size-3.5 shrink-0 text-blue-600"
                          aria-hidden="true"
                        />
                        <span>Instructor: {course.instructor}</span>
                      </p>
                    )}
                    {(course.duration || course.schedule) && (
                      <p className="flex items-center gap-1.5">
                        <Clock
                          className="size-3.5 shrink-0 text-blue-600"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {[course.duration, course.schedule]
                            .filter(Boolean)
                            .join(" • ")}
                        </span>
                      </p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <Calendar
                        className="size-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>
                        {course.enrollmentStatus === "pending"
                          ? `Applied on ${formatDisplayDate(course.actionDate)}`
                          : course.enrollmentStatus === "completed"
                            ? `Completed on ${formatDisplayDate(course.actionDate)}`
                            : `Enrolled on ${formatDisplayDate(course.actionDate)}`}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => setActiveCourse(course)}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700"
                  >
                    <BookOpen className="size-3.5" aria-hidden="true" />
                    <span>View Course Details</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Course Details Modal */}
      {activeCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveCourse(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-course-modal-title"
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setActiveCourse(null)}
              aria-label="Close course details"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap items-center gap-2 pr-8">
              {activeCourse.category && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {activeCourse.category}
                </span>
              )}
              {activeCourse.level && (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    LEVEL_STYLES[activeCourse.level] ??
                      "bg-slate-100 text-slate-700"
                  )}
                >
                  {activeCourse.level}
                </span>
              )}
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  (
                    STATUS_META[activeCourse.enrollmentStatus] ??
                    STATUS_META.enrolled
                  ).badgeClass
                )}
              >
                {
                  (
                    STATUS_META[activeCourse.enrollmentStatus] ??
                    STATUS_META.enrolled
                  ).label
                }
              </span>
            </div>

            <h2
              id="student-course-modal-title"
              className="mt-3 text-xl font-bold text-slate-900"
            >
              {activeCourse.title}
            </h2>

            {activeCourse.description && (
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {activeCourse.description}
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs text-slate-600 sm:grid-cols-2">
              <p>
                <span className="font-semibold text-slate-800">
                  Instructor:
                </span>{" "}
                {activeCourse.instructor || "TBA"}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Duration:</span>{" "}
                {activeCourse.duration || "TBA"}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Schedule:</span>{" "}
                {activeCourse.schedule || "TBA"}
              </p>
              <p>
                <span className="font-semibold text-slate-800">
                  Student Roll:
                </span>{" "}
                {activeCourse.studentId || "N/A"}
              </p>
              {activeCourse.department && (
                <p>
                  <span className="font-semibold text-slate-800">
                    Department:
                  </span>{" "}
                  {activeCourse.department}
                </p>
              )}
              {activeCourse.semester && (
                <p>
                  <span className="font-semibold text-slate-800">
                    Semester:
                  </span>{" "}
                  {activeCourse.semester}
                </p>
              )}
            </div>

            {activeCourse.enrollmentStatus === "pending" && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900">
                Your application is currently awaiting moderator approval. Once
                approved, your seat will be confirmed automatically.
              </div>
            )}

            {activeCourse.details?.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-4">
                <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Course Curriculum &amp; Highlights
                </p>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                  {activeCourse.details.map((detail, detailIdx) => (
                    <li
                      key={`${detail}-${detailIdx}`}
                      className="flex items-start gap-2"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-blue-600"
                        aria-hidden="true"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeCourse.topics?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Topics Covered
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeCourse.topics.map((topic, topicIdx) => (
                    <span
                      key={`${topic}-${topicIdx}`}
                      className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                className="h-9 cursor-pointer rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
