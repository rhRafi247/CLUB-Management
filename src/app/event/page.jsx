import { Suspense } from "react";
import EventCatalog from "@/components/EventCatalog";

export const metadata = {
  title: "Events | CPI ICT Hub",
  description:
    "Explore CPI ICT Hub workshops, hackathons, contests, and tech seminars.",
};

export default function EventPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading events...
        </div>
      }
    >
      <EventCatalog />
    </Suspense>
  );
}
