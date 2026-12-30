import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Code2,
  Compass,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Hash,
  MapPin,
  Sparkles,
  User,
} from "lucide-react";
import { getDashboardUser } from "@/lib/dashboard-auth";
import { getServerJwtToken } from "@/lib/jwt-server";
import {
  courseApplicationGet,
  getCompletedCourses,
  getData,
  getEventsData,
  getProjectsData,
  selectedStudent,
} from "@/lib/action/course";

export const metadata = {
  title: "Overview | Student LMS",
  description:
    "View your enrolled courses, pending applications, projects, and upcoming club events.",
};

function extractId(idOrObj) {
  if (!idOrObj) return "";
  if (typeof idOrObj === "object" && idOrObj.$oid) {
    return String(idOrObj.$oid);
  }
  return String(idOrObj).trim();
}

function formatDate(dateField) {
  const raw =
    typeof dateField === "object" && dateField?.$date
      ? dateField.$date
      : dateField;
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function matchesStudentRecord(record, { email, studentId }) {
  const recEmail = String(record?.email || "")
    .trim()
    .toLowerCase();
  const recStudentId = String(record?.studentId || "").trim();

  if (email && recEmail && recEmail === email) return true;
  if (studentId && recStudentId && recStudentId === studentId) return true;
  return false;
}

function belongsToStudentProject(project, { email, studentId, name }) {
  const projectEmail = String(project?.authorEmail || "")
    .trim()
    .toLowerCase();
  const projectStudentId = String(project?.studentId || "").trim();
  const projectAuthor = String(project?.author || "")
    .trim()
    .toLowerCase();

  if (email && projectEmail && projectEmail === email) return true;
  if (studentId && projectStudentId && projectStudentId === studentId) {
    return true;
  }
  if (name && projectAuthor && projectAuthor.includes(name)) return true;
  return false;
}

const COURSE_STATUS_BADGE = {
  enrolled: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  completed: "border-indigo-200 bg-indigo-50 text-indigo-700",
};

const COURSE_STATUS_LABEL = {
  enrolled: "Enrolled",
  pending: "Pending Approval",
  completed: "Completed",
};

const PROJECT_STATUS_BADGE = {
  Production: "bg-emerald-100/80 text-emerald-900",
  Prototype: "bg-amber-100/80 text-amber-900",
  "Open Source": "bg-blue-100/80 text-blue-900",
};

async function StudentOverviewContent() {
  await io();
  const user = await getDashboardUser();

  const normalizedEmail = String(user?.email || "")
    .trim()
    .toLowerCase();
  const userStudentId = String(user?.studentId || "").trim();
  const normalizedName = String(user?.name || "")
    .trim()
    .toLowerCase();

  let apiWarning = "";
  let selectedRecords = [];
  let applicationRecords = [];
  let runningCourses = [];
  let completedCourses = [];
  let allProjects = [];
  let allEvents = [];

  try {
    const token = await getServerJwtToken();
    const [
      selectedRes,
      applicationsRes,
      coursesRes,
      completedRes,
      projectsRes,
      eventsRes,
    ] = await Promise.all([
      selectedStudent({ token }),
      courseApplicationGet({ token }),
      getData({ throwOnError: true }),
      getCompletedCourses(),
      getProjectsData({ throwOnError: true }),
      getEventsData(),
    ]);

    selectedRecords = Array.isArray(selectedRes) ? selectedRes : [];
    applicationRecords = Array.isArray(applicationsRes) ? applicationsRes : [];
    runningCourses = Array.isArray(coursesRes) ? coursesRes : [];
    completedCourses = Array.isArray(completedRes) ? completedRes : [];
    allProjects = Array.isArray(projectsRes) ? projectsRes : [];
    allEvents = Array.isArray(eventsRes) ? eventsRes : [];
  } catch {
    apiWarning =
      "Some live dashboard data could not be loaded from the API server.";
  }

  const runningById = new Map();
  for (const course of runningCourses) {
    const id = extractId(course?._id ?? course?.id);
    if (id) runningById.set(id, course);
  }

  const completedById = new Map();
  for (const course of completedCourses) {
    const origId = extractId(course?.originalCourseId);
    const id = extractId(course?._id ?? course?.id);
    if (origId) completedById.set(origId, course);
    if (id) completedById.set(id, course);
  }

  const studentCourses = [];

  for (const record of selectedRecords) {
    if (
      !matchesStudentRecord(record, {
        email: normalizedEmail,
        studentId: userStudentId,
      })
    ) {
      continue;
    }
    const courseId = extractId(record?.courseId);
    const runningMatch = courseId ? runningById.get(courseId) : null;
    const completedMatch = courseId ? completedById.get(courseId) : null;
    const matched = runningMatch || completedMatch || null;
    const isCompleted = !runningMatch && Boolean(completedMatch);

    studentCourses.push({
      recordId: extractId(record?._id ?? record?.id),
      courseId,
      status: isCompleted ? "completed" : "enrolled",
      title: matched?.title || record?.courseTitle || "Untitled Course",
      category: matched?.category || "Course",
      instructor: matched?.instructor || "",
      schedule: matched?.schedule || "",
      duration: matched?.duration || "",
      date: isCompleted
        ? completedMatch?.completedAt || record?.selectedAt
        : record?.selectedAt || record?.appliedAt,
    });
  }

  for (const record of applicationRecords) {
    if (
      !matchesStudentRecord(record, {
        email: normalizedEmail,
        studentId: userStudentId,
      })
    ) {
      continue;
    }
    const courseId = extractId(record?.courseId);
    const matched =
      (courseId && runningById.get(courseId)) ||
      (courseId && completedById.get(courseId)) ||
      null;

    studentCourses.push({
      recordId: extractId(record?._id ?? record?.id),
      courseId,
      status: "pending",
      title: matched?.title || record?.courseTitle || "Untitled Course",
      category: matched?.category || "Course",
      instructor: matched?.instructor || "",
      schedule: matched?.schedule || "",
      duration: matched?.duration || "",
      date: record?.appliedAt,
    });
  }

  const studentProjects = allProjects
    .filter((project) =>
      belongsToStudentProject(project, {
        email: normalizedEmail,
        studentId: userStudentId,
        name: normalizedName,
      })
    )
    .map((project) => ({
      ...project,
      id: extractId(project?._id ?? project?.id),
    }));

  const upcomingEvents = allEvents
    .filter(
      (event) => event?.status !== "Completed" && event?.status !== "Closed"
    )
    .slice(0, 3);

  const enrolledCount = studentCourses.filter(
    (item) => item.status === "enrolled"
  ).length;
  const pendingCount = studentCourses.filter(
    (item) => item.status === "pending"
  ).length;
  const completedCount = studentCourses.filter(
    (item) => item.status === "completed"
  ).length;

  const stats = [
    {
      label: "Enrolled Courses",
      value: enrolledCount,
      badge: "Active",
      icon: BookOpen,
      iconBg: "bg-emerald-50 text-emerald-600",
      badgeClass: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending Applications",
      value: pendingCount,
      badge: "In Review",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      badgeClass: "border-amber-200/80 bg-amber-50 text-amber-700",
    },
    {
      label: "My Projects",
      value: studentProjects.length,
      badge: "Showcase",
      icon: FolderGit2,
      iconBg: "bg-blue-50 text-blue-600",
      badgeClass: "border-blue-200/80 bg-blue-50 text-blue-700",
    },
    {
      label: "Completed Courses",
      value: completedCount,
      badge: "Completed",
      icon: Award,
      iconBg: "bg-indigo-50 text-indigo-600",
      badgeClass: "border-indigo-200/80 bg-indigo-50 text-indigo-700",
    },
  ];

  const recentCourses = studentCourses.slice(0, 5);
  const recentProjects = studentProjects.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>Student LMS • Overview</span>
            </span>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {user?.name || "Student"}!
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-500">
              {user?.studentId && (
                <span className="inline-flex items-center gap-1.5">
                  <Hash className="size-3.5 text-blue-600" aria-hidden="true" />
                  <span>Roll / ID: {user.studentId}</span>
                </span>
              )}
              {user?.department && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2
                    className="size-3.5 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>{user.department}</span>
                </span>
              )}
              {user?.semester && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap
                    className="size-3.5 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>{user.semester}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/student/profile"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
            >
              <User className="size-3.5 text-blue-600" aria-hidden="true" />
              <span>Profile</span>
            </Link>
            <Link
              href="/dashboard/student/my-projects"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
            >
              <FolderGit2
                className="size-3.5 text-blue-600"
                aria-hidden="true"
              />
              <span>My Projects</span>
            </Link>
            <Link
              href="/course"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <Compass className="size-4" aria-hidden="true" />
              <span>Browse Courses</span>
            </Link>
          </div>
        </div>
      </section>

      {apiWarning && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800"
        >
          {apiWarning}
        </div>
      )}

      {/* Stat Cards */}
      <section
        aria-label="Student overview statistics"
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Courses & Projects */}
        <div className="space-y-6 lg:col-span-2">
          {/* Recent Courses */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  My Courses &amp; Applications
                </h2>
                <p className="text-xs text-slate-500">
                  Latest enrolled cohorts and pending applications
                </p>
              </div>
              <Link
                href="/dashboard/student/my-course"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>View All</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentCourses.length === 0 ? (
              <div className="p-8 text-center">
                <BookOpen
                  className="mx-auto size-9 text-slate-300"
                  aria-hidden="true"
                />
                <p className="mt-2.5 text-sm font-semibold text-slate-900">
                  No courses enrolled yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Apply to any running cohort to see your learning progress here.
                </p>
                <Link
                  href="/course"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentCourses.map((course, index) => (
                  <li
                    key={course.recordId || `${course.courseId}-${index}`}
                    className="flex flex-col justify-between gap-3 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {course.category}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            COURSE_STATUS_BADGE[course.status] ??
                            COURSE_STATUS_BADGE.enrolled
                          }`}
                        >
                          {COURSE_STATUS_LABEL[course.status] ?? "Enrolled"}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-sm font-bold text-slate-900">
                        {course.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {[
                          course.instructor && `Instructor: ${course.instructor}`,
                          course.schedule,
                          course.duration,
                        ]
                          .filter(Boolean)
                          .join(" • ") || "CPI ICT Hub Cohort"}
                      </p>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <p className="text-[11px] font-medium text-slate-400">
                        {course.status === "pending"
                          ? "Applied"
                          : course.status === "completed"
                            ? "Completed"
                            : "Enrolled"}
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        {formatDate(course.date)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Student Projects */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  My Recent Projects
                </h2>
                <p className="text-xs text-slate-500">
                  Projects you published to the CPI ICT Hub showcase
                </p>
              </div>
              <Link
                href="/dashboard/student/my-projects"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Manage Projects</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentProjects.length === 0 ? (
              <div className="p-8 text-center">
                <FolderGit2
                  className="mx-auto size-9 text-slate-300"
                  aria-hidden="true"
                />
                <p className="mt-2.5 text-sm font-semibold text-slate-900">
                  No projects added yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Publish your web, IoT, or robotics project from My Projects.
                </p>
                <Link
                  href="/dashboard/student/my-projects"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>Go to My Projects</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentProjects.map((project, index) => (
                  <li
                    key={project.id || `overview-project-${index}`}
                    className="flex flex-col justify-between gap-3 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {project.category || "Project"}
                        </span>
                        {project.status && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              PROJECT_STATUS_BADGE[project.status] ??
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {project.status}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 truncate text-sm font-bold text-slate-900">
                        {project.title}
                      </p>
                      {project.tags?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {project.tags.slice(0, 4).map((tag, tagIdx) => (
                            <span
                              key={`${tag}-${tagIdx}`}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
                      <Link
                        href={project.githubUrl || "https://github.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700"
                      >
                        <Code2 className="size-3.5" aria-hidden="true" />
                        <span>GitHub</span>
                      </Link>
                      <Link
                        href={project.demoUrl || "https://github.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900"
                      >
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        <span>Demo</span>
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Upcoming Events & Quick Actions */}
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 p-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upcoming Events
                </h2>
                <p className="text-xs text-slate-500">
                  Workshops, hackathons &amp; seminars
                </p>
              </div>
              <Link
                href="/event"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>All</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No upcoming events right now.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingEvents.map((event, index) => (
                  <li
                    key={extractId(event?._id ?? event?.id) || index}
                    className="space-y-1.5 p-4 transition-colors hover:bg-slate-50/70"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                        {event.category || "Event"}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {event.status || "Open"}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      {event.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      {event.date && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar
                            className="size-3 text-blue-600"
                            aria-hidden="true"
                          />
                          <span>{event.date}</span>
                        </span>
                      )}
                      {event.venue && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin
                            className="size-3 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{event.venue}</span>
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Quick Shortcuts
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Jump directly to key student tools
            </p>

            <div className="mt-4 space-y-2">
              <Link
                href="/dashboard/student/my-course"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="size-4 text-blue-600" aria-hidden="true" />
                  <span>View Enrolled Courses</span>
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>

              <Link
                href="/dashboard/student/my-projects"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
              >
                <span className="inline-flex items-center gap-2">
                  <FolderGit2
                    className="size-4 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>Publish or Edit Projects</span>
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>

              <Link
                href="/dashboard/student/profile"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
              >
                <span className="inline-flex items-center gap-2">
                  <User className="size-4 text-blue-600" aria-hidden="true" />
                  <span>Update Student Profile</span>
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>

              <Link
                href="/resources"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
              >
                <span className="inline-flex items-center gap-2">
                  <Compass className="size-4 text-blue-600" aria-hidden="true" />
                  <span>Learning Resources</span>
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StudentOverviewSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
      </div>
    </div>
  );
}

export default function StudentOverviewPage() {
  return (
    <Suspense fallback={<StudentOverviewSkeleton />}>
      <StudentOverviewContent />
    </Suspense>
  );
}
