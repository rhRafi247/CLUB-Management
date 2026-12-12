import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

const QUICK_LINKS = [
  { label: "Courses", href: "/course" },
  { label: "Events & Workshops", href: "/event" },
  { label: "Student Projects", href: "/projects" },
  { label: "Learning Resources", href: "/resources" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
          <div>
            <BrandLogo />
            <p className="mt-4 text-sm font-medium text-slate-600">
              Learn. Build. Connect. Innovate.
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
              Official ICT Club &amp; Student Learning Platform of CPI
              Polytechnic.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">Quick Links</h2>
            <ul className="mt-3 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-600 transition-colors hover:text-blue-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              CPI Polytechnic
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Department of Computer Science &amp; Technology
            </p>
            <p className="mt-2 text-sm text-slate-500">
              © 2025 CPI ICT Hub. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
