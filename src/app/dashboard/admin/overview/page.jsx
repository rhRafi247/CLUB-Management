import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import RoleDashboardView from "@/components/RoleDashboardView";
import { getUserData, courseApplicationGet } from "@/lib/action/course";
import { getServerJwtToken } from "@/lib/jwt-server";

const ADMIN_TABS = [
  {
    key: "overview",
    title: "Admin Operations Overview",
    description: "Monitor club membership, course cohorts, events, and showcase approvals.",
    items: [
      {
        title: "24 New Course Applications Pending Review",
        meta: "Modern Frontend & Python AI cohorts",
        status: "Action Needed",
      },
      {
        title: "CPI Intra-Polytechnic Hackathon 2026",
        meta: "18 team seats remaining • Registration Open",
        status: "Live",
      },
      {
        title: "3 Student Project Submissions Ready",
        meta: "Waiting to be published on Showcase",
        status: "Review",
      },
    ],
  },
  {
    key: "members",
    title: "Members & Role Management",
    description: "Manage Student, Moderator, and Admin accounts stored in MongoDB.",
    items: [
      {
        title: "Student Accounts",
        meta: "Default registration role via Better Auth",
        status: "Active",
      },
      {
        title: "Moderator & Executive Accounts",
        meta: "Track leads and code reviewers",
        status: "Verified",
      },
    ],
  },
  {
    key: "courses",
    title: "Manage Courses",
    description: "Create, update, or archive club skill tracks.",
    items: [
      {
        title: "6 Active Skill Tracks Published",
        meta: "Displayed on Home & /course catalog",
        status: "Published",
      },
    ],
  },
  {
    key: "applications",
    title: "Course & Event Applications",
    description: "Approve incoming student applications by cohort capacity.",
    items: [
      {
        title: "Spring 2026 Cohort Intake",
        meta: "24 pending applications across 4 tracks",
        status: "Pending",
      },
    ],
  },
  {
    key: "events",
    title: "Manage Events",
    description: "Control event registration status, seats, and venues.",
    items: [
      {
        title: "5 Upcoming / Open Events",
        meta: "Synced with /event catalog",
        status: "Active",
      },
    ],
  },
  {
    key: "projects",
    title: "Project Approvals",
    description: "Review and feature student builds on the public showcase.",
    items: [
      {
        title: "Smart Library Seat Finder",
        meta: "Submitted by Team Alpha (CST)",
        status: "Pending",
      },
    ],
  },
  {
    key: "settings",
    title: "Club Site Settings",
    description: "Configure banners, open lab hours, and API integrations.",
    items: [
      {
        title: "Better Auth & MongoDB Connection",
        meta: "Database: ict-management",
        status: "Connected",
      },
    ],
  },
];

function extractCount(data, keys = [], fallback = "—") {
  if (typeof data === "number") return String(data);
  if (Array.isArray(data)) return String(data.length);
  if (data && typeof data === "object") {
    for (const key of keys) {
      if (typeof data[key] === "number" || typeof data[key] === "string") {
        return String(data[key]);
      }
    }
    const count =
      data.total ??
      data.count ??
      (Array.isArray(data.applications) ? data.applications.length : undefined) ??
      (Array.isArray(data.users) ? data.users.length : undefined) ??
      (Array.isArray(data.data) ? data.data.length : undefined);

    if (typeof count === "number" || typeof count === "string") {
      return String(count);
    }
  }
  return fallback;
}

async function getAdminStats(token) {
  const [usersResult, applicationsResult] = await Promise.allSettled([
    getUserData({ token }),
    courseApplicationGet({ token }),
  ]);

  const memberCount =
    usersResult.status === "fulfilled"
      ? extractCount(usersResult.value, ["totalUsers", "usersCount"], "450+")
      : "450+";

  const applicationCount =
    applicationsResult.status === "fulfilled"
      ? extractCount(
          applicationsResult.value,
          ["totalApplications", "applicationsCount", "pendingCount"],
          "24"
        )
      : "24";

  return [
    { label: "Registered Members", value: memberCount, hint: "Verified accounts" },
    { label: "Course Applications", value: applicationCount, hint: "Pending approval" },
    { label: "Active Events", value: "5", hint: "Open & upcoming" },
    { label: "Project Submissions", value: "11", hint: "Awaiting showcase" },
  ];
}

async function AdminDashboardContent({ searchParams }) {
  const user = await requireDashboardRole("admin");
  const token = await getServerJwtToken();
  const resolvedParams = await searchParams;
  const tab =
    typeof resolvedParams?.tab === "string" ? resolvedParams.tab : "overview";
  const stats = await getAdminStats(token);

  return (
    <RoleDashboardView
      user={user}
      badge="Admin Console"
      badgeClass="border-indigo-200/80 bg-indigo-50 text-indigo-800"
      title="Admin Console"
      subtitle="Manage CPI ICT Hub members, courses, event registrations, and project approvals."
      activeTab={tab}
      tabs={ADMIN_TABS}
      stats={stats}
      highlights={[
        "Only accounts with role 'admin' can access this console.",
        "Approve course cohort applicants before seat limits fill.",
        "Connect backend CRUD APIs to replace static preview counts.",
      ]}
      quickActions={[
        { label: "Review Course Catalog", href: "/course" },
        { label: "Review Event Listings", href: "/event" },
        { label: "View Project Showcase", href: "/projects" },
      ]}
    />
  );
}

export default function Overview({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-sm text-slate-500">
          Loading Admin Console...
        </div>
      }
    >
      <AdminDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}