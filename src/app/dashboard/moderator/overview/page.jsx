import React, { Suspense } from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Hash,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import {
  courseApplicationGet,
  getUserData,
  selectedStudent,
} from "@/lib/action/course";
import { getServerJwtToken } from "@/lib/jwt-server";

const RECENT_STUDENTS_LIMIT = 7;

const BASE_STATS = [
  {
    key: "totalEnrolled",
    label: "Total Enrolled Students",
    value: "0",
    badge: "Students Only",
    icon: Users,
    iconBg: "bg-blue-50 text-blue-600",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  {
    key: "selectedStudents",
    label: "Selected Students",
    value: "0",
    badge: "Approved",
    icon: UserCheck,
    iconBg: "bg-emerald-50 text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  {
    key: "pendingApplications",
    label: "Pending Applications",
    value: "0",
    badge: "Needs Review",
    icon: ClipboardList,
    iconBg: "bg-amber-50 text-amber-600",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  {
    key: "completedCourses",
    label: "Completed Courses",
    value: "19",
    badge: "Completed",
    icon: CheckCircle2,
    iconBg: "bg-indigo-50 text-indigo-600",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
];

const STATUS_BADGE = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  selected: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  return parts
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getIdValue(idField) {
  if (!idField) return "";
  if (typeof idField === "object" && idField?.$oid) return idField.$oid;
  return String(idField);
}

function formatSelectedDate(dateField) {
  const raw =
    typeof dateField === "object" && dateField?.$date ? dateField.$date : dateField;
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function extractArray(data, nestedKeys = ["users", "students", "applications", "data"]) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    for (const key of nestedKeys) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
}

async function StatsCardsSection() {
  const token = await getServerJwtToken();
  const [usersRes, applicationsRes, selectedRes] = await Promise.allSettled([
    getUserData({ token }),
    courseApplicationGet({ token }),
    selectedStudent({ token }),
  ]);

  const usersData = usersRes.status === "fulfilled" ? usersRes.value : [];
  const applicationsData =
    applicationsRes.status === "fulfilled" ? applicationsRes.value : [];
  const selectedStudentsData =
    selectedRes.status === "fulfilled" ? selectedRes.value : [];

  const rawUsers = extractArray(usersData);
  const studentUsers = rawUsers.filter((user) => {
    const roleValue = String(user?.role || user?.userRole || "")
      .trim()
      .toLowerCase();
    return roleValue === "student";
  });

  const applications = extractArray(applicationsData);
  const selectedStudents = extractArray(selectedStudentsData);

  const totalStudentsCount = studentUsers.length;
  const totalApplicationsCount = applications.length;
  const selectedCount = selectedStudents.length;

  const stats = BASE_STATS.map((item) => {
    if (item.key === "totalEnrolled") {
      return { ...item, value: String(totalStudentsCount) };
    }
    if (item.key === "selectedStudents") {
      return { ...item, value: String(selectedCount) };
    }
    if (item.key === "pendingApplications") {
      return { ...item, value: String(totalApplicationsCount) };
    }
    return item;
  });

  return (
    <section
      aria-label="Student statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex size-11 items-center justify-center rounded-xl ${item.iconBg}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.badgeClass}`}
              >
                {item.badge}
              </span>
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              {item.value}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {item.label}
            </p>
          </div>
        );
      })}
    </section>
  );
}

function StatsCardsSkeleton() {
  return (
    <section
      aria-label="Loading student statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {BASE_STATS.map((item) => (
        <div
          key={item.key}
          className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
        />
      ))}
    </section>
  );
}

async function RecentStudentsSection() {
  const token = await getServerJwtToken();
  const [selectedRes, applicationsRes] = await Promise.allSettled([
    selectedStudent({ token }),
    courseApplicationGet({ token }),
  ]);

  const data = selectedRes.status === "fulfilled" ? selectedRes.value : [];
  const applicationsData =
    applicationsRes.status === "fulfilled" ? applicationsRes.value : [];
  const apiUnavailable =
    selectedRes.status === "rejected" && applicationsRes.status === "rejected";

  const allStudents = extractArray(data);
  const recentStudents = allStudents.slice(0, RECENT_STUDENTS_LIMIT);
  const totalApplicationsCount = extractArray(applicationsData).length;

  return (
    <div className="space-y-4">
      {apiUnavailable && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          Could not connect to the API server. Start the backend server or verify{" "}
          <code className="font-mono text-xs">NEXT_PUBLIC_API_URL</code> to see live student data.
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Recent Students Table (2 cols) */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-2">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent Students
            </h2>
            <p className="text-xs text-slate-500">
              Showing latest {recentStudents.length} of {allStudents.length}{" "}
              selected students
            </p>
          </div>

          <div className="relative w-full sm:w-60">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search student or ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100 md:hidden">
          {recentStudents.length > 0 ? (
            recentStudents.map((student, index) => {
              const rowKey =
                getIdValue(student._id) || student.studentId || index;
              const normalizedStatus = String(
                student.status || "approved"
              ).toLowerCase();
              const selectedDate = formatSelectedDate(student.selectedAt);

              return (
                <div key={`mobile-${rowKey}`} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                        {getInitials(student.fullName)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {student.fullName || "Unknown Student"}
                        </p>
                        <p className="text-xs text-slate-500">
                          ID: {student.studentId || "N/A"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[normalizedStatus] ||
                        "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {student.status || "approved"}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50/70 px-3 py-2 text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">
                      {student.courseTitle || "Untitled Course"}
                    </p>
                    <p className="mt-0.5 text-slate-500">
                      {student.department || "N/A"}
                      {student.semester ? ` • ${student.semester}` : ""}
                      {selectedDate ? ` • ${selectedDate}` : ""}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-4 py-10 text-center text-xs text-slate-500">
              No recent students found.
            </div>
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">Dept. / Sem</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentStudents.length > 0 ? (
                recentStudents.map((student, index) => {
                  const rowKey =
                    getIdValue(student._id) || student.studentId || index;
                  const normalizedStatus = String(
                    student.status || "approved"
                  ).toLowerCase();
                  const selectedDate = formatSelectedDate(student.selectedAt);

                  return (
                    <tr
                      key={rowKey}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                            {getInitials(student.fullName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {student.fullName || "Unknown Student"}
                            </p>
                            <p className="inline-flex items-center gap-1 truncate text-xs text-slate-500">
                              <Hash
                                className="size-3 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                              <span>ID: {student.studentId || "N/A"}</span>
                            </p>
                            {student.email && (
                              <p className="truncate text-[11px] text-slate-400">
                                {student.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-slate-800">
                          {student.courseTitle || "Untitled Course"}
                        </p>
                        {student.phone && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {student.phone}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                          <GraduationCap
                            className="size-3.5 shrink-0 text-blue-600"
                            aria-hidden="true"
                          />
                          <span>{student.department || "N/A"}</span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {student.semester || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_BADGE[normalizedStatus] ||
                            "border-slate-200 bg-slate-100 text-slate-700"
                          }`}
                        >
                          {student.status || "approved"}
                        </span>
                        {selectedDate && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {selectedDate}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    No recent students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Right Column: Cohort & Attendance Snapshot (1 col) */}
      <aside className="space-y-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            Course Capacity
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Seat allocation across active batches
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">Full-Stack Web Dev</span>
                <span className="text-blue-600">28 / 30</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[93%] rounded-full bg-blue-600" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">UI/UX & Product</span>
                <span className="text-emerald-600">20 / 25</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[80%] rounded-full bg-emerald-600" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">Python & Data</span>
                <span className="text-indigo-600">16 / 30</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[53%] rounded-full bg-indigo-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/60 p-5 shadow-xs">
          <p className="text-xs font-bold tracking-wide text-blue-700 uppercase">
            Selection Summary
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">
              {allStudents.length} students
            </span>{" "}
            are currently approved into active courses, with{" "}
            <span className="font-bold text-amber-700">
              {totalApplicationsCount} applications
            </span>{" "}
            waiting for review.
          </p>
        </div>
      </aside>
    </div>
    </div>
  );
}

function RecentStudentsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2" />
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs" />
    </div>
  );
}

export default function StudentOverviewPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Header */}
        <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>Student Overview</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Students Overview
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Overview of active students, selected candidates, and course
              progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <BookOpen className="size-4 text-blue-600" aria-hidden="true" />
              <span>View Applications</span>
            </button>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Student</span>
            </button>
          </div>
        </header>

        {/* Stat Cards with Suspense */}
        <Suspense fallback={<StatsCardsSkeleton />}>
          <StatsCardsSection />
        </Suspense>

        {/* Main Content Grid with Suspense */}
        <Suspense fallback={<RecentStudentsSkeleton />}>
          <RecentStudentsSection />
        </Suspense>
    </div>
  );
}