import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import RoleDashboardView from "@/components/RoleDashboardView";

const STUDENT_STATS = [
  { label: "Enrolled Cohorts", value: "2", hint: "Active this sprint" },
  { label: "Lab Assignments", value: "6/8", hint: "75% completed" },
  { label: "Upcoming Events", value: "3", hint: "Registered passes" },
  { label: "Project Demos", value: "1", hint: "Submitted for review" },
];





export default function StudentPage({ searchParams }) {
  return (
    <div></div>
  );
}
