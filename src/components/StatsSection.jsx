import { getUserData } from "@/lib/action/course";
import { BookOpen, Box, CalendarCheck2, Users } from "lucide-react";

export default async function StatsSection() {
  const userData = await getUserData();
  const DEFAULT_STATS = [
    {
      id: "members",
      label: "Active Members",
      value: userData.length + "+",
      icon: Users,
    },
    {
      id: "courses",
      label: "Structured Courses",
      value: "18+",
      icon: BookOpen,
    },
    {
      id: "projects",
      label: "Student Projects",
      value: "65+",
      icon: Box,
    },
    {
      id: "events",
      label: "Workshops & Events",
      value: "32+",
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
