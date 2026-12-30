import { io } from "next/cache";
import { db } from "@/lib/auth";
import {
  getData,
  getEventsData,
  getProjectsData,
} from "@/lib/action/course";
import { BookOpen, Box, CalendarCheck2, Users } from "lucide-react";

function formatStatCount(settledResult, fallback) {
  if (
    settledResult?.status === "fulfilled" &&
    Array.isArray(settledResult.value)
  ) {
    return `${settledResult.value.length}+`;
  }
  return fallback;
}

export default async function StatsSection() {
  // Exclude dynamic uncached fetches & any internal Date.now() from prerendering.
  await io();

  const [memberCountRes, coursesRes, projectsRes, eventsRes] =
    await Promise.allSettled([
      db.collection("user").countDocuments(),
      getData({ throwOnError: true }),
      getProjectsData({ throwOnError: true }),
      getEventsData(),
    ]);

  const memberCountValue =
    memberCountRes.status === "fulfilled" &&
    typeof memberCountRes.value === "number"
      ? `${memberCountRes.value}+`
      : "450+";

  const DEFAULT_STATS = [
    {
      id: "members",
      label: "Active Members",
      value: memberCountValue,
      icon: Users,
    },
    {
      id: "courses",
      label: "Structured Courses",
      value: formatStatCount(coursesRes, "18+"),
      icon: BookOpen,
    },
    {
      id: "projects",
      label: "Student Projects",
      value: formatStatCount(projectsRes, "65+"),
      icon: Box,
    },
    {
      id: "events",
      label: "Workshops & Events",
      value: formatStatCount(eventsRes, "32+"),
      icon: CalendarCheck2,
    },
  ];

  return (
    <section
      aria-label="Club statistics"
      className="bg-slate-50/70 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DEFAULT_STATS.map(({ id, label, value, icon: Icon }) => (
            <div
              key={id ?? label}
              className="rounded-xl border border-slate-200/70 bg-white px-6 py-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-2">
                {Icon && (
                  <Icon
                    className="size-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                )}
                <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  {label}
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
