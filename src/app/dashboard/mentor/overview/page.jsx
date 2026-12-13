import React from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Mail,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";

const STATS = [
  {
    label: "Total Enrolled Students",
    value: "148",
    badge: "+12 this week",
    icon: Users,
    iconBg: "bg-blue-50 text-blue-600",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  {
    label: "Selected Students",
    value: "64",
    badge: "Approved",
    icon: UserCheck,
    iconBg: "bg-emerald-50 text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  {
    label: "Pending Applications",
    value: "23",
    badge: "Needs Review",
    icon: ClipboardList,
    iconBg: "bg-amber-50 text-amber-600",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  {
    label: "Completed Courses",
    value: "19",
    badge: "Archived",
    icon: CheckCircle2,
    iconBg: "bg-indigo-50 text-indigo-600",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
];

const STUDENTS = [
  {
    id: "STU-1042",
    name: "Nafisa Rahman",
    email: "nafisa.rahman@example.com",
    course: "Full-Stack Web Development",
    department: "Computer Science",
    semester: "6th",
    status: "Selected",
  },
  {
    id: "STU-1048",
    name: "Tanvir Ahmed",
    email: "tanvir.ahmed@example.com",
    course: "UI/UX & Product Design",
    department: "Information Tech",
    semester: "5th",
    status: "Selected",
  },
  {
    id: "STU-1053",
    name: "Maliha Chowdhury",
    email: "maliha.c@example.com",
    course: "Python & Data Fundamentals",
    department: "Computer Science",
    semester: "4th",
    status: "Pending",
  },
  {
    id: "STU-1059",
    name: "Fahim Mahmud",
    email: "fahim.mahmud@example.com",
    course: "Next.js & Cloud Basics",
    department: "Software Eng.",
    semester: "7th",
    status: "Selected",
  },
  {
    id: "STU-1064",
    name: "Sadia Islam",
    email: "sadia.islam@example.com",
    course: "Database & API Engineering",
    department: "Information Tech",
    semester: "6th",
    status: "Pending",
  },
];

const STATUS_BADGE = {
  Selected: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function StudentOverviewPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8">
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

        {/* Stat Cards */}
        <section
          aria-label="Student statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {STATS.map((item) => {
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

        {/* Main Content Grid: Student Directory + Course Distribution */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Student List Table (2 cols) */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-2">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Students
                </h2>
                <p className="text-xs text-slate-500">
                  Selected and enrolled learners across active courses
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

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Course</th>
                    <th className="px-5 py-3">Dept. / Sem</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {STUDENTS.map((student) => (
                    <tr
                      key={student.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {student.name}
                            </p>
                            <p className="inline-flex items-center gap-1 truncate text-xs text-slate-500">
                              <Mail
                                className="size-3 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                              <span>{student.id}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-slate-800">
                          {student.course}
                        </p>
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                          <GraduationCap
                            className="size-3.5 text-blue-600"
                            aria-hidden="true"
                          />
                          <span>{student.department}</span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {student.semester} Semester
                        </p>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE[student.status] ||
                            "border-slate-200 bg-slate-100 text-slate-700"
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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
                    <span className="text-slate-700">
                      Full-Stack Web Dev
                    </span>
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
                <span className="font-bold text-slate-900">64 students</span>{" "}
                are currently approved into active courses, with{" "}
                <span className="font-bold text-amber-700">23 applications</span>{" "}
                waiting for review.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}