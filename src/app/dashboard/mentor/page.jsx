import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import RoleDashboardView from "@/components/RoleDashboardView";

const MENTOR_STATS = [
  { label: "Assigned Cohorts", value: "2", hint: "Active tracks" },
  { label: "Pending Reviews", value: "9", hint: "Student PRs waiting" },
  { label: "Active Students", value: "64", hint: "Across cohorts" },
  { label: "Lab Sessions", value: "4", hint: "Scheduled this week" },
];

const MENTOR_TABS = [
  {
    key: "overview",
    title: "Mentor Hub Overview",
    description: "Review student code submissions, cohorts, and upcoming labs.",
    items: [
      {
        title: "Modern Frontend with React & Tailwind",
        meta: "38 enrolled students • Week 6 active",
        status: "Active Track",
      },
      {
        title: "PR Review: Student Attendance Dashboard UI",
        meta: "Submitted 2h ago • CST 6th Sem",
        status: "Needs Review",
      },
      {
        title: "Thursday Code Lab & Q&A Clinic",
        meta: "3:00 PM • CST Software Lab 02",
        status: "Upcoming",
      },
    ],
  },
  {
    key: "cohorts",
    title: "Assigned Skill Cohorts",
    description: "Tracks where you serve as lead or co-mentor.",
    items: [
      {
        title: "Modern Frontend with React & Tailwind",
        meta: "Sun & Tue • 3:00 PM • 38 students",
        status: "Leading",
      },
      {
        title: "Full-Stack Web Apps with Next.js & PostgreSQL",
        meta: "Sun & Wed • 4:00 PM • 26 students",
        status: "Co-Mentor",
      },
    ],
  },
  {
    key: "reviews",
    title: "Pending Code Reviews",
    description: "GitHub pull requests and project demos awaiting feedback.",
    items: [
      {
        title: "PR #42 — Course Catalog Filter & Modal",
        meta: "By Rakibul Hasan • 18 files changed",
        status: "Pending",
      },
      {
        title: "PR #45 — ESP32 MQTT Telemetry Chart",
        meta: "By Robotics Squad • 9 files changed",
        status: "Pending",
      },
    ],
  },
  {
    key: "submissions",
    title: "Student Lab Submissions",
    description: "Track weekly assignment completion across cohorts.",
    items: [
      {
        title: "Week 6 — Next.js Routing & Layout Lab",
        meta: "29/38 submitted",
        status: "Grading",
      },
    ],
  },
  {
    key: "sessions",
    title: "Scheduled Lab Sessions",
    description: "In-person lab hours and workshop slots.",
    items: [
      {
        title: "React State & API Integration Workshop",
        meta: "Tue • 3:00 PM • CST Lab 02",
        status: "Scheduled",
      },
    ],
  },
];

async function MentorDashboardContent({ searchParams }) {
  const user = await requireDashboardRole("mentor");
  const resolvedParams = await searchParams;
  const tab =
    typeof resolvedParams?.tab === "string" ? resolvedParams.tab : "overview";

  return (
    <RoleDashboardView
      user={user}
      badge="Mentor Hub"
      badgeClass="border-cyan-200/80 bg-cyan-50 text-cyan-800"
      title="Mentor Workspace"
      subtitle="Manage your assigned cohorts, review student code submissions, and run lab clinics."
      activeTab={tab}
      tabs={MENTOR_TABS}
      stats={MENTOR_STATS}
      highlights={[
        "Review pending PRs within 48 hours of lab deadlines.",
        "Share starter repos and slides in the Resources archive.",
        "Coordinate hackathon team check-ins with Admin Console.",
      ]}
      quickActions={[
        { label: "View Course Catalog", href: "/course" },
        { label: "Inspect Student Projects", href: "/projects" },
        { label: "Manage Study Resources", href: "/resources" },
      ]}
    />
  );
}

export default function MentorPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-sm text-slate-500">
          Loading Mentor Hub...
        </div>
      }
    >
      <MentorDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
