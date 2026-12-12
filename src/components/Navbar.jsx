"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import BrandLogo from "@/components/BrandLogo";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/course" },
  { label: "Events", href: "/event" },
  { label: "Projects", href: "/projects" },
  { label: "Resources", href: "/resources" },
  { label: "About", href: "/about" },
];

const PORTAL_LINKS = [
  { label: "Student LMS", href: "/dashboard/student" },
  { label: "Admin Console", href: "/dashboard/admin" },
];

function isRouteActive(pathname, href) {
  if (!pathname) return href === "/";
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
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
              "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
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

function ActiveNavLinks(props) {
  const pathname = usePathname();
  return <NavLinksMarkup pathname={pathname} {...props} />;
}

function NavLinks(props) {
  return (
    <Suspense fallback={<NavLinksMarkup pathname="/" {...props} />}>
      <ActiveNavLinks {...props} />
    </Suspense>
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

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <BrandLogo />

        <NavLinks className="hidden items-center gap-1 lg:flex" />

        <div className="hidden items-center gap-4 lg:flex">
          <span className="h-5 w-px bg-slate-200" aria-hidden="true" />

          <AuthButtons />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
        >
          <NavLinks
            className="flex flex-col gap-1"
            itemClassName="w-full px-3 py-2"
            onNavigate={closeMobile}
          />

          <div className="my-3 border-t border-slate-200 pt-3">
            <div className="flex flex-col gap-1">
              {PORTAL_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobile}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <AuthButtons
            className="pt-1"
            itemClassName="flex-1"
            onNavigate={closeMobile}
          />
        </div>
      )}
    </header>
  );
}
