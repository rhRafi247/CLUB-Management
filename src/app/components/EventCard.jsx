"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Loader2, MapPin, Pencil, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import EventEditDialog from "./EventEditDialog";
import { deleteEvent, updateEvent } from "@/lib/action/course";
import { resizeImageToDataUrl } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

const EVENT_STATUSES = [
  "Registration Open",
  "Upcoming",
  "Closed",
  "Completed",
];

const STATUS_STYLES = {
  "Registration Open": "bg-emerald-100/80 text-emerald-900",
  Upcoming: "bg-amber-100/80 text-amber-900",
  Closed: "bg-rose-100/80 text-rose-900",
  Completed: "bg-slate-200/80 text-slate-800",
};

export default function EventCard({ event }) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState(
    event.status || "Upcoming"
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isCompleted = currentStatus === "Completed";
  const statusOptions =
    currentStatus && !EVENT_STATUSES.includes(currentStatus)
      ? [currentStatus, ...EVENT_STATUSES]
      : EVENT_STATUSES;

  const handleStatusChange = async (eventObj) => {
    const nextStatus = eventObj.target.value;
    if (!nextStatus || nextStatus === currentStatus || isUpdatingStatus) return;

    const previousStatus = currentStatus;
    setCurrentStatus(nextStatus);
    setStatusError("");
    setIsUpdatingStatus(true);

    try {
      await updateEvent(event.id, { status: nextStatus });
      router.refresh();
    } catch (err) {
      setCurrentStatus(previousStatus);
      setStatusError(err?.message || "Failed to update status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Persist the dialog payload, then let the server EventList re-fetch.
  const handleSaved = async (payload) => {
    const { imageFile, ...rest } = payload;

    // A newly picked file becomes a base64 data URL; otherwise keep/remove
    // the existing imageSrc exactly as the dialog left it.
    const imageSrc = imageFile
      ? await resizeImageToDataUrl(imageFile, 960)
      : rest.imageSrc;

    // Throws on failure — the dialog catches it and shows the error inline.
    await updateEvent(event.id, { ...rest, imageSrc });
    if (rest.status) {
      setCurrentStatus(rest.status);
    }
    router.refresh();
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteEvent(event.id);
      router.refresh();
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete event.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {event.imageSrc ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.imageSrc}
            alt={event.imageAlt ?? event.title ?? "Event cover"}
            className="size-full object-cover"
            onError={(e) => {
              // Documents may reference images missing from public/.
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {event.category}
          </span>
          <div className="flex items-center gap-1.5">
            {isUpdatingStatus && (
              <Loader2
                className="size-3.5 animate-spin text-slate-400"
                aria-hidden="true"
              />
            )}
            <select
              value={currentStatus}
              disabled={isUpdatingStatus}
              onChange={handleStatusChange}
              aria-label={`Status for ${event.title || "event"}`}
              className={cn(
                "cursor-pointer rounded-full border border-transparent px-2.5 py-1 text-xs font-semibold transition focus:border-blue-500 focus:outline-none disabled:cursor-wait disabled:opacity-70",
                STATUS_STYLES[currentStatus] ?? "bg-slate-100 text-slate-700"
              )}
            >
              {statusOptions.map((statusOption) => (
                <option
                  key={statusOption}
                  value={statusOption}
                  className="bg-white text-slate-900"
                >
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        {statusError && (
          <p
            role="alert"
            className="mt-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700"
          >
            {statusError}
          </p>
        )}

        <h3 className="mt-3 text-base leading-snug font-bold text-slate-900">
          {event.title}
        </h3>

        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {event.description}
          </p>
        )}

        <div className="mt-auto grid grid-cols-2 gap-x-2 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar
              className="size-3.5 shrink-0 text-blue-600"
              aria-hidden="true"
            />
            <span className="truncate">{event.date}</span>
          </span>
          <span className="inline-flex items-center justify-end gap-1.5">
            <Clock
              className="size-3.5 shrink-0 text-blue-600"
              aria-hidden="true"
            />
            <span className="truncate">{event.time}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin
              className="size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <span className="truncate">{event.venue}</span>
          </span>
          <span className="inline-flex items-center justify-end gap-1.5">
            <Users
              className="size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <span>
              {isCompleted ? "Event Ended" : `${event.seatsLeft ?? 0} seats left`}
            </span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
        <EventEditDialog
          event={event}
          onSave={handleSaved}
          trigger={
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full cursor-pointer rounded-xl border-slate-200/90 bg-white text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          }
        />

        <Dialog>
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="destructive"
                size="lg"
                className="w-full cursor-pointer rounded-xl border border-rose-200/80 bg-rose-50/60 text-xs font-semibold text-rose-600 shadow-2xs transition-all hover:border-rose-300 hover:bg-rose-100/80 hover:text-rose-700"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete this event?</DialogTitle>
              <DialogDescription>
                This permanently removes the event from the catalog. This action
                cannot be undone.
              </DialogDescription>
            </DialogHeader>

            {deleteError && (
              <p
                role="alert"
                className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {deleteError}
              </p>
            )}

            <DialogFooter>
              <DialogClose
                render={
                  <Button type="button" variant="outline" disabled={isDeleting}>
                    Cancel
                  </Button>
                }
              />
              <Button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                {isDeleting && (
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                )}
                <span>{isDeleting ? "Deleting..." : "Delete event"}</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </article>
  );
}
