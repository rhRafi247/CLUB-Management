import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RoleDashboardView({
  user,
  badge,
  badgeClass,
  title,
  subtitle,
  activeTab,
  tabs,
  stats,
  highlights,
  quickActions,
}) {
  const currentTab =
    tabs.find((item) => item.key === activeTab) ?? tabs[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
              badgeClass
            )}
          >
            {badge}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {title}, {user?.name || "Member"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <p className="font-semibold text-slate-900">{user?.email}</p>
          {user?.studentId && <p className="mt-0.5">ID: {user.studentId}</p>}
          {user?.department && (
            <p className="mt-0.5 truncate max-w-56">{user.department}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
          >
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {currentTab.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {currentTab.description}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 capitalize">
              {currentTab.key}
            </span>
          </div>

          <ul className="mt-5 space-y-3">
            {currentTab.items.map((item) => (
              <li
                key={item.title}
                className="flex flex-col gap-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.meta}</p>
                  </div>
                </div>
                <span className="self-start rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 sm:self-center">
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Role Highlights
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600">
              {highlights.map((text) => (
                <li key={text} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-blue-600"
                    aria-hidden="true"
                  />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">
              Quick Actions
            </h2>
            <div className="mt-4 space-y-2">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
                >
                  <span>{action.label}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
