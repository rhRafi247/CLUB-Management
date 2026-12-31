"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { clearJwtCache } from "@/lib/action/course";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/course" },
  { label: "Events", href: "/event" },
  { label: "Projects", href: "/projects" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
];

const ROLE_DASHBOARDS = {
  student: { label: "Student LMS", href: "/dashboard/student/overview" },
  moderator: { label: "Moderator Hub", href: "/dashboard/moderator/overview" },
  admin: { label: "Admin Console", href: "/dashboard/admin/overview" },
};

function isRouteActive(pathname, href) {
  if (!pathname) return href === "/";
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function NavLinksMarkup({ pathname, className, itemClassName, onNavigate }) {
  return (
    <div className={className}>
      {NAV_LINKS.map((item) => {
        const active = isRouteActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors xl:px-3.5",
              active
                ? "bg-blue-600 font-semibold text-white shadow-xs hover:bg-blue-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              itemClassName
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

function AuthButtons({ className, itemClassName, onNavigate }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Link
        href="/sign-in"
        onClick={onNavigate}
        className={cn(
          buttonVariants({ variant: "outline", size: "default" }),
          "h-9 border-slate-200 bg-white px-3.5 text-slate-700 hover:bg-slate-50 hover:text-slate-900",
          itemClassName
        )}
      >
        Sign In
      </Link>
      <Link
        href="/sign-up"
        onClick={onNavigate}
        className={cn(
          buttonVariants({ variant: "default", size: "default" }),
          "h-9 bg-blue-600 px-3.5 text-white hover:bg-blue-700",
          itemClassName
        )}
      >
        Sign Up
      </Link>
    </div>
  );
}

function UserSessionControls({
  user,
  onSignOut,
  isSigningOut,
  onNavigate,
  mobile = false,
}) {
  const normalizedRole = user.role === "mentor" ? "moderator" : user.role;
  const roleKey =
    typeof normalizedRole === "string" && ROLE_DASHBOARDS[normalizedRole]
      ? normalizedRole
      : "student";
  const dashboard = ROLE_DASHBOARDS[roleKey];

  return (
    <div
      className={cn(
        mobile ? "flex flex-col gap-3" : "flex items-center gap-3"
      )}
    >
      <Link
        href={dashboard.href}
        onClick={onNavigate}
        className={cn(
          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100",
          mobile && "h-10 justify-center text-sm"
        )}
      >
        <LayoutDashboard className="size-3.5" aria-hidden="true" />
        <span>{dashboard.label}</span>
      </Link>

      <div
        className={cn(
          "flex items-center gap-2.5",
          mobile &&
            "rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5"
        )}
      >
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name || "Profile avatar"}
            className="size-8 shrink-0 rounded-full border border-slate-200 object-cover"
          />
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            {getInitials(user.name)}
          </span>
        )}
        <div className="min-w-0 leading-tight">
          <p className="max-w-24 truncate text-xs font-bold text-slate-900 xl:max-w-32">
            {user.name || "Member"}
          </p>
          <p className="text-[11px] font-medium text-slate-500 capitalize">
            {roleKey}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={isSigningOut}
        onClick={onSignOut}
        className={cn(
          "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60",
          mobile && "h-10 w-full text-sm"
        )}
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        <span>{isSigningOut ? "Signing Out..." : "Sign Out"}</span>
      </button>
    </div>
  );
}

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  const closeMobile = () => setMobileOpen(false);
  const user = session?.user ?? null;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      clearJwtCache();
      await fetch("/api/jwt", { method: "DELETE" }).catch(() => null);
      await signOut();
      closeMobile();
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <BrandLogo />

        <NavLinksMarkup
          pathname={pathname}
          className="hidden items-center gap-1 lg:flex"
        />

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <span className="h-5 w-px bg-slate-200" aria-hidden="true" />

          {isPending ? (
            <div
              aria-hidden="true"
              className="h-9 w-36 animate-pulse rounded-lg bg-slate-100"
            />
          ) : user ? (
            <UserSessionControls
              user={user}
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
            />
          ) : (
            <AuthButtons />
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
        >
          <NavLinksMarkup
            pathname={pathname}
            className="flex flex-col gap-1"
            itemClassName="w-full px-3 py-2"
            onNavigate={closeMobile}
          />

          <div className="mt-3 border-t border-slate-200 pt-3">
            {isPending ? (
              <div
                aria-hidden="true"
                className="h-10 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ) : user ? (
              <UserSessionControls
                user={user}
                onSignOut={handleSignOut}
                isSigningOut={isSigningOut}
                onNavigate={closeMobile}
                mobile
              />
            ) : (
              <AuthButtons
                className="pt-1"
                itemClassName="flex-1"
                onNavigate={closeMobile}
              />
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}
