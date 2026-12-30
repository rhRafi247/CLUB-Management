import { Suspense } from "react";
import { io } from "next/cache";
import EventCatalog from "@/components/EventCatalog";
import { getEventsData } from "@/lib/action/course";

export const metadata = {
  title: "Events | CPI ICT Hub",
  description:
    "Explore CPI ICT Hub workshops, hackathons, contests, and tech seminars.",
};

async function EventCatalogLoader() {
  await io();
  const data = await getEventsData();
  const events = (Array.isArray(data) ? data : []).map((event) => ({
    ...event,
    // API documents carry a Mongo `_id`; EventCatalog looks everything up by `id`.
    id: String(event?._id ?? event?.id ?? ""),
  }));

  return (
    <Suspense>
      <EventCatalog events={events} />
    </Suspense>
  );
}

export default function EventPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading events...
        </div>
      }
    >
      <EventCatalogLoader />
    </Suspense>
  );
}
