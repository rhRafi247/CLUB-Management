import DashboardSidebar from "@/app/components/DashboardSidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-50/70 lg:flex-row">
      <DashboardSidebar />
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
