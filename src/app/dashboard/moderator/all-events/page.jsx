import { Suspense } from "react";
import EventList from "@/app/components/EventList";

export const metadata = {
  title: "All Events | Moderator Hub",
  description: "Browse every event published on CPI ICT Hub.",
};

export default function AllEvents() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-sm text-slate-500">Loading events...</div>
      }
    >
      <EventList />
    </Suspense>
  );
}
