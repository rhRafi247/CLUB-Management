import { io } from "next/cache";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getEventsData } from "@/lib/action/course";
import EventCard from "./EventCard";

// Async server component: fetches every event and renders the card grid.
// Callers must wrap it in <Suspense> (cacheComponents).
export default async function EventList() {
  await io();
  let events = [];
  let loadError = "";

  try {
    const data = await getEventsData({ throwOnError: true });
    events = (Array.isArray(data) ? data : []).map((event) => ({
      ...event,
      // API documents carry a Mongo `_id`; cards key off `id`.
      id: String(event?._id ?? event?.id ?? ""),
    }));
  } catch {
    // Keep the rest of the page usable even when the Express API is down.
    loadError = "Could not load events from the server.";
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
          All Events
          {!loadError && (
            <span className="font-semibold text-slate-500"> ({events.length})</span>
          )}
        </h2>
        <Link
          href="/dashboard/moderator/add-event"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Event</span>
        </Link>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No events published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((item) => (
            <EventCard key={item.id} event={item} />
          ))}
        </div>
      )}
    </section>
  );
}
