import { Suspense } from "react";
import { requireDashboardRole } from "@/lib/dashboard-auth";
import { getSiteSettings } from "@/lib/site-settings";
import SiteSettingsForm from "@/app/components/SiteSettingsForm";

export const metadata = {
  title: "Site Settings | Admin Console",
  description:
    "Configure CPI ICT Hub home hero banner, club details, CTA, and access toggles.",
};

async function SideSettingsContent() {
  await requireDashboardRole("admin");
  const settings = await getSiteSettings();
  return <SiteSettingsForm initialSettings={settings} />;
}

export default function SideSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white lg:col-span-2" />
            <div className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
          </div>
        </div>
      }
    >
      <SideSettingsContent />
    </Suspense>
  );
}
