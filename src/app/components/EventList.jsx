import { getEventsData } from "@/lib/action/course";
import EventCard from "./EventCard";

// Async server component: fetches every event and renders the card grid.
// Callers must wrap it in <Suspense> (cacheComponents).
export default async function EventList() {
  let events = [];
  let loadError = "";

  try {
    const data = await getEventsData();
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
      <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
        All Events
        {!loadError && (
          <span className="font-semibold text-slate-500"> ({events.length})</span>
        )}
      </h2>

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
