import { useId } from "react";
import Link from "next/link";

export default function BrandLogo() {
  const gradientId = useId();

  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      <span className="flex size-9 items-center justify-center rounded-lg border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-2xs">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-7"
          aria-hidden="true"
        >
          <path
            d="M18 4L30 11V25L18 32L6 25V11L18 4Z"
            fill={`url(#${gradientId})`}
            fillOpacity="0.18"
            stroke={`url(#${gradientId})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M18 4V18M18 18L30 11M18 18L6 11M18 18V32"
            stroke={`url(#${gradientId})`}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="2.6" fill="#2563EB" />
          <circle cx="18" cy="4" r="2" fill="#06B6D4" />
          <circle cx="30" cy="11" r="2" fill="#2563EB" />
          <circle cx="30" cy="25" r="2" fill="#06B6D4" />
          <circle cx="18" cy="32" r="2" fill="#2563EB" />
          <circle cx="6" cy="25" r="2" fill="#06B6D4" />
          <circle cx="6" cy="11" r="2" fill="#2563EB" />
          <defs>
            <linearGradient
              id={gradientId}
              x1="6"
              y1="4"
              x2="30"
              y2="32"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#2563EB" />
              <stop offset="1" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight text-slate-900">
        CPI ICT Hub
      </span>
    </Link>
  );
}
