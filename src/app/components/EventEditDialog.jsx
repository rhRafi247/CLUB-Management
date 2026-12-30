"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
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
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

const buildForm = (event) => ({
  title: event?.title || "",
  category: event?.category || EVENT_CATEGORIES[0],
  status: event?.status || EVENT_STATUSES[0],
  description: event?.description || "",
  imageSrc: event?.imageSrc || "",
  imageAlt: event?.imageAlt || "",
  date: event?.date || "",
  time: event?.time || "",
  venue: event?.venue || "",
  seatsLeft: event?.seatsLeft ?? "",
});

export default function EventEditDialog({ event, onSave, trigger }) {
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState(() => buildForm(event));
  const [tags, setTags] = useState(() =>
    Array.isArray(event?.tags) ? event.tags : []
  );
  const [tagInput, setTagInput] = useState("");
  const [details, setDetails] = useState(() =>
    Array.isArray(event?.details) && event.details.length > 0
      ? event.details
      : [""]
  );

  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(
    event?.imageSrc || ""
  );
  const fileInputRef = useRef(null);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Re-sync from the latest event data each time the dialog opens.
  // Done here instead of a useEffect — react-compiler lint rules forbid
  // setState synchronously inside an effect.
  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      setFormData(buildForm(event));
      setTags(Array.isArray(event?.tags) ? event.tags : []);
      setDetails(
        Array.isArray(event?.details) && event.details.length > 0
          ? event.details
          : [""]
      );
      setImagePreviewUrl(event?.imageSrc || "");
      setImageFile(null);
      setTagInput("");
      setError("");
    }
    setOpen(nextOpen);
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setError("");
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreviewUrl("");
    updateField("imageSrc", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const addTag = () => {
    const incoming = tagInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    setTags((prev) => {
      const existing = new Set(prev);
      return [...prev, ...incoming.filter((item) => !existing.has(item))];
    });
    setTagInput("");
    if (error) setError("");
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  };

  const addDetailRow = () => {
    setDetails((prev) => [...prev, ""]);
  };

  const updateDetailAt = (index, value) => {
    setDetails((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
    if (error) setError("");
  };

  const removeDetailRow = (index) => {
    setDetails((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : [""]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanDetails = details.map((item) => item.trim()).filter(Boolean);
    const parsedSeats = Number(formData.seatsLeft);

    if (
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

    if (tags.length === 0) {
      setError("Please add at least one event tag.");
      return;
    }

    if (cleanDetails.length === 0) {
      setError("Please add at least one event highlight.");
      return;
    }

    const payload = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      imageAlt: formData.imageAlt.trim(),
      date: formData.date.trim(),
      time: formData.time.trim(),
      venue: formData.venue.trim(),
      seatsLeft: parsedSeats,
      tags,
      details: cleanDetails,
      imageFile,
    };

    try {
      setIsSubmitting(true);
      if (typeof onSave === "function") {
        await onSave(payload, event);
      }
      setOpen(false);
    } catch (err) {
      setError(err?.message || "Failed to update event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          trigger || (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full cursor-pointer rounded-xl border-slate-200/90 bg-white text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700"
            >
              Edit
            </Button>
          )
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>Edit Event</DialogTitle>
            <DialogDescription>
              Update event details, schedule, tags, and highlights. Click save
              changes when you are done.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <Label htmlFor="edit-event-title">Event Title *</Label>
                <Input
                  id="edit-event-title"
                  required
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. CPI Intra-Polytechnic Hackathon 2026"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-event-category">Category *</Label>
                <select
                  id="edit-event-category"
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {formData.category &&
                    !EVENT_CATEGORIES.includes(formData.category) && (
                      <option value={formData.category}>
                        {formData.category}
                      </option>
                    )}
                  {EVENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <Label htmlFor="edit-event-status">Status *</Label>
                <select
                  id="edit-event-status"
                  value={formData.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {formData.status &&
                    !EVENT_STATUSES.includes(formData.status) && (
                      <option value={formData.status}>{formData.status}</option>
                    )}
                  {EVENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field>
              <Label htmlFor="edit-event-description">Description *</Label>
              <textarea
                id="edit-event-description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="A 12-hour team sprint to build practical software and campus-automation prototypes."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </Field>

            {/* Cover Image & Alt Text */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <Label htmlFor="edit-event-image-file">Cover Image</Label>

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
                        id="edit-event-image-file"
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
                          {imagePreviewUrl ? "Change Image" : "Upload from PC"}
                        </span>
                      </button>

                      {imagePreviewUrl && (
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
                        : "PNG, JPG, or WEBP up to 5 MB. Leave as is to keep the current image."}
                    </p>
                  </div>
                </div>
              </div>

              <Field>
                <Label htmlFor="edit-event-image-alt">Image Alt Text *</Label>
                <Input
                  id="edit-event-image-alt"
                  required
                  value={formData.imageAlt}
                  onChange={(e) => updateField("imageAlt", e.target.value)}
                  placeholder="Students collaborating at CPI Intra-Polytechnic Hackathon"
                  className="bg-white"
                />
              </Field>
            </div>

            {/* Date, Time, Venue, Seats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <Label htmlFor="edit-event-date">Date *</Label>
                <Input
                  id="edit-event-date"
                  required
                  value={formData.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  placeholder="e.g. Jan 24, 2026"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-event-time">Time *</Label>
                <Input
                  id="edit-event-time"
                  required
                  value={formData.time}
                  onChange={(e) => updateField("time", e.target.value)}
                  placeholder="e.g. 9:00 AM – 9:00 PM"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-event-venue">Venue *</Label>
                <Input
                  id="edit-event-venue"
                  required
                  value={formData.venue}
                  onChange={(e) => updateField("venue", e.target.value)}
                  placeholder="e.g. CPI Central Auditorium"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-event-seats">Seats Left *</Label>
                <Input
                  id="edit-event-seats"
                  type="number"
                  min={0}
                  required
                  value={formData.seatsLeft}
                  onChange={(e) => updateField("seatsLeft", e.target.value)}
                  placeholder="e.g. 18"
                />
              </Field>
            </div>

            {/* Tags Array Input */}
            <Field>
              <Label htmlFor="edit-event-tag-input">Tags *</Label>
              <div className="flex gap-2">
                <Input
                  id="edit-event-tag-input"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="e.g. Teams of 2-4, Web and IoT, Prize Pool"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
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
            </Field>

            {/* Details Array Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Event Details / Highlights *</Label>
                <button
                  type="button"
                  onClick={addDetailRow}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add Highlight</span>
                </button>
              </div>

              <div className="space-y-2">
                {details.map((detail, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={detail}
                      onChange={(e) => updateDetailAt(index, e.target.value)}
                      placeholder={`Highlight ${index + 1} (e.g. Open to all CPI departments)`}
                      aria-label={`Event detail ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeDetailRow(index)}
                      aria-label={`Remove detail ${index + 1}`}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </FieldGroup>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </p>
          )}

          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              {isSubmitting && (
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isSubmitting ? "Saving Changes..." : "Save changes"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
