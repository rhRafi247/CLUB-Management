"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

function HideOnDashboardContent({ children }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard")) {
    return null;
  }
  return children;
}

export default function HideOnDashboard({ children }) {
  return (
    <Suspense fallback={null}>
      <HideOnDashboardContent>{children}</HideOnDashboardContent>
    </Suspense>
  );
}
