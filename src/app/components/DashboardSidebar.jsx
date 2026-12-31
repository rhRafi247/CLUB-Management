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
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  UserCheck,
  Users,
  X,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth-client";
import { clearJwtCache } from "@/lib/action/course";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";

const ROLE_CONFIG = {
  student: {
    label: "Student LMS",
    basePath: "/dashboard/student",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
    items: [
      { label: "Overview", href: "/dashboard/student/overview", icon: LayoutDashboard },
      {
        label: "My Courses",
        href: "/dashboard/student/my-course",
        icon: BookOpen,
      },
      {
        label: "My Projects",
        href: "/dashboard/student/my-projects",
        icon: FolderGit2,
      },
      {
        label: "Become a Moderator",
        href: "/dashboard/student/become-moderator",
        icon: Award,
      },
      {
        label: "Profile",
        href: "/dashboard/student/profile",
        icon: User,
      },
      // {
      //   label: "Certificates",
      //   href: "/dashboard/student?tab=certificates",
      //   icon: Award,
      // },
    ],
  },
  moderator: {
    label: "Moderator Hub",
    basePath: "/dashboard/moderator",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    items: [
      { label: "Overview", href: "/dashboard/moderator/overview", icon: LayoutDashboard },
      {
        label: "Courses",
        href: "/dashboard/moderator/all-course",
        icon: BookOpen,
      },
      {
        label: "Events",
        href: "/dashboard/moderator/all-events",
        icon: Calendar,
      },
      {
        label: "Projects",
        href: "/dashboard/moderator/all-projects",
        icon: FolderGit2,
      },
      {
        label: "Gallery",
        href: "/dashboard/moderator/all-gallery",
        icon: Images,
      },
      {
        label: "Course Applications",
        href: "/dashboard/moderator/course-applications",
        icon: ClipboardCheck,
      },
      {
        label: "Profile",
        href: "/dashboard/moderator/profile",
        icon: User,
      },
      
    ],
  },
  admin: {
    label: "Admin Console",
    basePath: "/dashboard/admin",
    // Admins can also work inside the moderator dashboard.
    extraBasePaths: ["/dashboard/moderator"],
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
    items: [
      {
        section: "Admin",
        label: "Overview",
        href: "/dashboard/admin/overview",
        icon: LayoutDashboard,
      },
      {
        label: "Members & Roles",
        href: "/dashboard/admin/members",
        icon: Users,
      },
      {
        label: "Moderator Requests",
        href: "/dashboard/admin/moderator-requests",
        icon: UserCheck,
      },
      {
        label: "Profile",
        href: "/dashboard/moderator/profile",
        icon: User,
      },
      
      {
        label: "Courses",
        href: "/dashboard/moderator/all-course",
        icon: BookOpen,
      },
      {
        label: "Course Applications",
        href: "/dashboard/moderator/course-applications",
        icon: ClipboardCheck,
      },
      {
        label: "Events",
        href: "/dashboard/moderator/all-events",
        icon: Calendar,
      },
      {
        label: "Projects",
        href: "/dashboard/moderator/all-projects",
        icon: FolderGit2,
      },
      {
        label: "Gallery",
        href: "/dashboard/moderator/all-gallery",
        icon: Images,
      },
      {
        label: "Site Settings",
        href: "/dashboard/admin/side-settings",
        icon: Settings,
      },
      
    ],
  },
};

const CHILD_TO_PARENT_PATH = {
  "/dashboard/moderator/add-course": "/dashboard/moderator/all-course",
  "/dashboard/moderator/add-event": "/dashboard/moderator/all-events",
  "/dashboard/moderator/add-project": "/dashboard/moderator/all-projects",
  "/dashboard/moderator/add-gallery": "/dashboard/moderator/all-gallery",
};

function resolveRole(roleValue) {
  if (roleValue === "mentor") return "moderator";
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
  const effectivePath = CHILD_TO_PARENT_PATH[pathname] || pathname;
  if (!itemQuery) {
    if (effectivePath === itemPath) return !tabParam;
    if (
      itemPath === "/dashboard/moderator/all-course" &&
      effectivePath?.startsWith("/dashboard/moderator/all-course/")
    ) {
      return true;
    }
    return false;
  }
  if (effectivePath !== itemPath) return false;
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
          {config.items.map(({ section, label, href, icon: Icon }) => {
            const active = isNavItemActive(pathname, tabParam, href);
            return (
              <div key={href}>
                {section && (
                  <p className="px-3 pt-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    {section}
                  </p>
                )}
                <Link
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
              </div>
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

        <ThemeToggle
          showLabel
          className="w-full justify-start"
        />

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

    if (user && pathname) {
      const allowedPrefixes = [
        config.basePath,
        ...(config.extraBasePaths ?? []),
      ];

      if (!allowedPrefixes.some((prefix) => pathname.startsWith(prefix))) {
        router.replace(`${config.basePath}/overview`);
      }
    }
  }, [
    isPending,
    user,
    pathname,
    config.basePath,
    config.extraBasePaths,
    router,
  ]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      clearJwtCache();
      await fetch("/api/jwt", { method: "DELETE" }).catch(() => null);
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
      <div className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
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

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="dashboard-mobile-sidebar"
              aria-label={
                mobileOpen ? "Close dashboard menu" : "Open dashboard menu"
              }
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="dashboard-mobile-sidebar"
            className="mt-3 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-xl border border-slate-200/80 bg-white shadow-sm"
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
