"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { addEvent } from "@/lib/action/course"; // প্রয়োজনে আপনার event action ফাংশন দিয়ে বদলান
import { resizeImageToDataUrl } from "@/lib/image-utils";

const EVENT_CATEGORIES = [
  "Hackathon",
  "Workshop",
  "Seminar",
  "Bootcamp",
  "Competition",
];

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

function slugifyId(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AddEventForm({ defaultVenue = "" }) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    id: "",
    category: "Hackathon",
    status: "Registration Open",
    title: "",
    description: "",
    imageAlt: "",
    date: "",
    time: "",
    venue: defaultVenue,
    seatsLeft: "18",
  });

  const [isCustomId, setIsCustomId] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [details, setDetails] = useState([""]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Event image must be smaller than 5 MB.");
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  const removeImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "title" && !isCustomId) {
        next.id = slugifyId(value);
      }
      return next;
    });
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  const handleIdChange = (value) => {
    setIsCustomId(true);
    setFormData((prev) => ({ ...prev, id: slugifyId(value) }));
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  const addTag = () => {
    const incoming = tagInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (incoming.length === 0) return;

    setTags((prev) => {
      const existing = new Set(prev);
      const unique = incoming.filter((item) => !existing.has(item));
      return [...prev, ...unique];
    });
    setTagInput("");
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  };

  const updateDetailAt = (index, value) => {
    setDetails((prev) => prev.map((item, idx) => (idx === index ? value : item)));
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  const addDetailRow = () => {
    setDetails((prev) => [...prev, ""]);
  };

  const removeDetailRow = (index) => {
    setDetails((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : [""]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanDetails = details.map((item) => item.trim()).filter(Boolean);
    const parsedSeats = Number(formData.seatsLeft);
    const eventId = (formData.id || slugifyId(formData.title)).trim();

    if (
      !eventId ||
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.imageAlt.trim() ||
      !formData.date.trim() ||
      !formData.time.trim() ||
      !formData.venue.trim() ||
      !Number.isFinite(parsedSeats) ||
      parsedSeats < 0
    ) {
      setError("Please fill in all required event fields.");
      return;
    }

    if (!imageFile) {
      setError("Please upload an event cover image from your PC.");
      return;
    }

    if (tags.length === 0) {
      setError("Please add at least one event tag.");
      return;
    }

    if (cleanDetails.length === 0) {
      setError("Please add at least one event detail highlight.");
      return;
    }

    setError("");
    setIsSubmitted(false);
    setIsSubmitting(true);

    try {
      const imageSrc = await resizeImageToDataUrl(imageFile, 960);

      const eventPayload = {
        id: eventId,
        category: formData.category,
        status: formData.status,
        title: formData.title.trim(),
        description: formData.description.trim(),
        imageSrc,
        imageAlt: formData.imageAlt.trim(),
        date: formData.date.trim(),
        time: formData.time.trim(),
        venue: formData.venue.trim(),
        seatsLeft: parsedSeats,
        tags,
        details: cleanDetails,
      };

      await addEvent(eventPayload);

      setFormData({
        id: "",
        category: "Hackathon",
        status: "Registration Open",
        title: "",
        description: "",
        imageAlt: "",
        date: "",
        time: "",
        venue: defaultVenue,
        seatsLeft: "18",
      });
      setIsCustomId(false);
      removeImage();
      setTagInput("");
      setTags([]);
      setDetails([""]);
      setIsSubmitted(true);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to publish event. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewDetails = details.map((item) => item.trim()).filter(Boolean);
  const statusClass =
    STATUS_STYLES[formData.status] ?? "bg-slate-100 text-slate-700";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Add New Event
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create an event with schedule, venue, seat availability, tags, and
            highlights.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:items-start">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 xl:col-span-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="event-title"
                className="block text-sm font-medium text-slate-700"
              >
                Event Title *
              </label>
              <input
                id="event-title"
                required
                value={formData.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. CPI Intra-Polytechnic Hackathon 2026"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="event-id"
                className="block text-sm font-medium text-slate-700"
              >
                Event ID (Slug) *
              </label>
              <input
                id="event-id"
                required
                value={formData.id}
                onChange={(e) => handleIdChange(e.target.value)}
                placeholder="e.g. cpi-intra-polytechnic-hackathon-2026"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="event-category"
                className="block text-sm font-medium text-slate-700"
              >
                Category *
              </label>
              <select
                id="event-category"
                value={formData.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="event-status"
                className="block text-sm font-medium text-slate-700"
              >
                Status *
              </label>
              <select
                id="event-status"
                value={formData.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              >
                {EVENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="event-description"
              className="block text-sm font-medium text-slate-700"
            >
              Description *
            </label>
            <textarea
              id="event-description"
              rows={3}
              required
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="A 12-hour team sprint to build practical software and campus-automation prototypes solving real polytechnic challenges."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div>
              <label
                htmlFor="event-image-file"
                className="block text-sm font-semibold text-slate-800"
              >
                Event Cover Image *
              </label>

              <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-400 sm:w-44">
                  {imagePreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreviewUrl}
                      alt={formData.imageAlt || "Event cover preview"}
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="size-6" aria-hidden="true" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      id="event-image-file"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageChange}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
                    >
                      <Upload className="size-3.5" aria-hidden="true" />
                      <span>
                        {imageFile ? "Change Image" : "Upload from PC"}
                      </span>
                    </button>

                    {imageFile && (
                      <button
                        type="button"
                        onClick={removeImage}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {imageFile
                      ? `Selected: ${imageFile.name}`
                      : "PNG, JPG, or WEBP up to 5 MB (16:9 recommended)."}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="event-image-alt"
                className="block text-sm font-medium text-slate-700"
              >
                Image Alt Text *
              </label>
              <input
                id="event-image-alt"
                required
                value={formData.imageAlt}
                onChange={(e) => updateField("imageAlt", e.target.value)}
                placeholder="Students collaborating at CPI Intra-Polytechnic Hackathon"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-date"
                className="block text-sm font-medium text-slate-700"
              >
                Date *
              </label>
              <input
                id="event-date"
                required
                value={formData.date}
                onChange={(e) => updateField("date", e.target.value)}
                placeholder="e.g. Jan 24, 2026"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="event-time"
                className="block text-sm font-medium text-slate-700"
              >
                Time *
              </label>
              <input
                id="event-time"
                required
                value={formData.time}
                onChange={(e) => updateField("time", e.target.value)}
                placeholder="e.g. 9:00 AM – 9:00 PM"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="event-venue"
                className="block text-sm font-medium text-slate-700"
              >
                Venue *
              </label>
              <input
                id="event-venue"
                required
                value={formData.venue}
                onChange={(e) => updateField("venue", e.target.value)}
                placeholder="e.g. CPI Central Auditorium"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="event-seats"
                className="block text-sm font-medium text-slate-700"
              >
                Seats Left *
              </label>
              <input
                id="event-seats"
                type="number"
                min={0}
                required
                value={formData.seatsLeft}
                onChange={(e) => updateField("seatsLeft", e.target.value)}
                placeholder="e.g. 18"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Tags Array Input */}
          <div>
            <label
              htmlFor="event-tag-input"
              className="block text-sm font-medium text-slate-700"
            >
              Tags *
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="event-tag-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="e.g. Teams of 2-4, Web & IoT, Prize Pool"
                className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={addTag}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            {tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      aria-label={`Remove ${tag}`}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Details Array Input */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">
                Event Details / Highlights *
              </label>
              <button
                type="button"
                onClick={addDetailRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>Add Highlight</span>
              </button>
            </div>

            <div className="mt-2 space-y-2">
              {details.map((detail, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={detail}
                    onChange={(e) => updateDetailAt(index, e.target.value)}
                    placeholder={`Highlight ${index + 1} (e.g. Open to all CPI departments)`}
                    aria-label={`Event detail ${index + 1}`}
                    className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeDetailRow(index)}
                    aria-label={`Remove detail ${index + 1}`}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </p>
          )}

          {isSubmitted && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
            >
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              <span>Event created successfully!</span>
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isSubmitting ? "Publishing Event..." : "Publish Event"}</span>
          </button>
        </form>

        {/* Live Event Card Preview */}
        <div className="space-y-3 xl:col-span-5">
          <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            Live Card Preview
          </p>
          <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-slate-100">
              {imagePreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreviewUrl}
                  alt={formData.imageAlt || formData.title || "Event cover"}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-slate-400">
                  <ImagePlus className="size-8" aria-hidden="true" />
                  <span className="text-xs font-medium">
                    Upload a cover image from your PC
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {formData.category}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    statusClass
                  )}
                >
                  {formData.status}
                </span>
              </div>

              <h2 className="mt-4 text-lg leading-snug font-bold text-slate-900">
                {formData.title || "CPI Intra-Polytechnic Hackathon 2026"}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {formData.description ||
                  "A 12-hour team sprint to build practical software and campus-automation prototypes solving real polytechnic challenges."}
              </p>

              {previewDetails.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-600">
                  {previewDetails.map((detail, idx) => (
                    <li key={`${detail}-${idx}`} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-blue-600"
                        aria-hidden="true"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              )}

              {tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-indigo-50/80 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar
                    className="size-3.5 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>{formData.date || "Jan 24, 2026"}</span>
                </span>
                <span className="inline-flex items-center justify-end gap-1.5">
                  <Clock className="size-3.5 text-blue-600" aria-hidden="true" />
                  <span className="truncate">
                    {formData.time || "9:00 AM – 9:00 PM"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin
                    className="size-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {formData.venue || "CPI Central Auditorium"}
                  </span>
                </span>
                <span className="inline-flex items-center justify-end gap-1.5">
                  <Users
                    className="size-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{formData.seatsLeft || 0} seats left</span>
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}