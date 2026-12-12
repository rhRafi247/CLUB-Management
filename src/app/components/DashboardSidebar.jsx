"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  ClipboardCheck,
  ClipboardList,
  Code2,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth-client";
import BrandLogo from "@/components/BrandLogo";

const ROLE_CONFIG = {
  student: {
    label: "Student LMS",
    basePath: "/dashboard/student",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
    items: [
      { label: "Overview", href: "/dashboard/student", icon: LayoutDashboard },
      {
        label: "My Courses",
        href: "/dashboard/student?tab=courses",
        icon: BookOpen,
      },
      {
        label: "Assignments & Labs",
        href: "/dashboard/student?tab=assignments",
        icon: ClipboardList,
      },
      {
        label: "Registered Events",
        href: "/dashboard/student?tab=events",
        icon: Calendar,
      },
      {
        label: "My Projects",
        href: "/dashboard/student?tab=projects",
        icon: FolderGit2,
      },
      {
        label: "Certificates",
        href: "/dashboard/student?tab=certificates",
        icon: Award,
      },
    ],
  },
  mentor: {
    label: "Mentor Hub",
    basePath: "/dashboard/mentor",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    items: [
      { label: "Overview", href: "/dashboard/mentor", icon: LayoutDashboard },
      {
        label: "Assigned Cohorts",
        href: "/dashboard/mentor?tab=cohorts",
        icon: BookOpen,
      },
      {
        label: "Add Course",
        href: "/dashboard/mentor/add-course",
        icon: BookOpen,
      },
      {
        label: "Code Reviews",
        href: "/dashboard/mentor?tab=reviews",
        icon: Code2,
      },
      {
        label: "Submissions",
        href: "/dashboard/mentor?tab=submissions",
        icon: ClipboardCheck,
      },
      {
        label: "Lab Sessions",
        href: "/dashboard/mentor?tab=sessions",
        icon: Calendar,
      },
    ],
  },
  admin: {
    label: "Admin Console",
    basePath: "/dashboard/admin",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
    items: [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      {
        label: "Members & Roles",
        href: "/dashboard/admin?tab=members",
        icon: Users,
      },
      {
        label: "Manage Courses",
        href: "/dashboard/admin?tab=courses",
        icon: BookOpen,
      },
      {
        label: "Applications",
        href: "/dashboard/admin?tab=applications",
        icon: ClipboardList,
      },
      {
        label: "Manage Events",
        href: "/dashboard/admin?tab=events",
        icon: Calendar,
      },
      {
        label: "Project Approvals",
        href: "/dashboard/admin?tab=projects",
        icon: FolderGit2,
      },
      {
        label: "Site Settings",
        href: "/dashboard/admin?tab=settings",
        icon: Settings,
      },
    ],
  },
};

function resolveRole(roleValue) {
  if (typeof roleValue === "string" && ROLE_CONFIG[roleValue]) {
    return roleValue;
  }
  return "student";
}

function getInitials(name) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function isNavItemActive(pathname, tabParam, itemHref) {
  const [itemPath, itemQuery] = itemHref.split("?");
  if (pathname !== itemPath) return false;
  if (!itemQuery) return !tabParam;
  const targetTab = new URLSearchParams(itemQuery).get("tab");
  return tabParam === targetTab;
}

function SidebarContent({
  activeRole,
  user,
  pathname,
  tabParam,
  onNavigate,
  onSignOut,
  isSigningOut,
}) {
  const config = ROLE_CONFIG[activeRole];

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="space-y-3 border-b border-slate-100 px-4 py-4">
          <BrandLogo />
          <div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                config.badgeClass
              )}
            >
              <Shield className="size-3.5" aria-hidden="true" />
              <span>{config.label}</span>
            </span>
          </div>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1 p-3">
          {config.items.map(({ label, href, icon: Icon }) => {
            const active = isNavItemActive(pathname, tabParam, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-blue-600 font-semibold text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-white" : "text-slate-400"
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name || "Member avatar"}
              className="size-9 shrink-0 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {getInitials(user?.name)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {user?.name || "CPI Member"}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500 capitalize">
              {activeRole} Portal
            </p>
          </div>
        </div>

        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <button
          type="button"
          disabled={isSigningOut}
          onClick={onSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  );
}

function InteractiveDashboardSidebar({ role: serverRole, user: serverUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const { data: session, isPending } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user ?? serverUser ?? null;
  const activeRole = resolveRole(user?.role ?? serverRole);
  const config = ROLE_CONFIG[activeRole];

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/sign-in");
      return;
    }

    if (user && pathname && !pathname.startsWith(config.basePath)) {
      router.replace(config.basePath);
    }
  }, [isPending, user, pathname, config.basePath, router]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      <div className="border-b border-slate-200/80 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandLogo />
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold sm:inline-flex",
                config.badgeClass
              )}
            >
              <Shield className="size-3" aria-hidden="true" />
              <span>{config.label}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="dashboard-mobile-sidebar"
            aria-label={
              mobileOpen ? "Close dashboard menu" : "Open dashboard menu"
            }
            className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div
            id="dashboard-mobile-sidebar"
            className="mt-3 rounded-xl border border-slate-200/80 bg-white"
          >
            <SidebarContent
              activeRole={activeRole}
              user={user}
              pathname={pathname}
              tabParam={tabParam}
              onNavigate={() => setMobileOpen(false)}
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
            />
          </div>
        )}
      </div>

      <aside
        aria-label="Dashboard sidebar"
        className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white lg:block"
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent
            activeRole={activeRole}
            user={user}
            pathname={pathname}
            tabParam={tabParam}
            onSignOut={handleSignOut}
            isSigningOut={isSigningOut}
          />
        </div>
      </aside>
    </>
  );
}

export default function DashboardSidebar({ role, user }) {
  return (
    <Suspense
      fallback={
        <aside
          aria-label="Dashboard sidebar loading"
          className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white p-4 lg:block"
        >
          <div className="h-8 w-32 animate-pulse rounded-lg bg-slate-100" />
        </aside>
      }
    >
      <InteractiveDashboardSidebar role={role} user={user} />
    </Suspense>
  );
}
