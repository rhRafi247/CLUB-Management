"use client";

import React, { useEffect, useRef, useState } from "react";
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

const CATEGORIES = [
  "Web Development",
  "DevOps",
  "Cyber Security",
  "UI/UX Design",
  "Data Science",
  "Mobile App Development",
];

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function CourseEditDialog({ course, onSave, trigger }) {
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: CATEGORIES[0],
    level: LEVELS[0],
    description: "",
    imageSrc: "",
    imageAlt: "",
    duration: "",
    schedule: "",
    seatsLeft: "",
    instructor: "",
  });

  const [topics, setTopics] = useState([]);
  const [topicInput, setTopicInput] = useState("");
  const [details, setDetails] = useState([""]);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const fileInputRef = useRef(null);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Sync existing course data whenever dialog opens or course prop changes
  useEffect(() => {
    if (!course) return;
    setFormData({
      title: course.title || "",
      category: course.category || CATEGORIES[0],
      level: course.level || LEVELS[0],
      description: course.description || "",
      imageSrc: course.imageSrc || "",
      imageAlt: course.imageAlt || "",
      duration: course.duration || "",
      schedule: course.schedule || "",
      seatsLeft: course.seatsLeft ?? "",
      instructor: course.instructor || "",
    });
    setTopics(Array.isArray(course.topics) ? course.topics : []);
    setDetails(
      Array.isArray(course.details) && course.details.length > 0
        ? course.details
        : [""]
    );
    setImagePreviewUrl(course.imageSrc || "");
    setImageFile(null);
    setError("");
    setIsSubmitted(false);
  }, [course, open]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  // Cover image handlers
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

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

  // Topics array handlers
  const addTopic = () => {
    const trimmed = topicInput.trim();
    if (!trimmed) return;
    if (!topics.includes(trimmed)) {
      setTopics((prev) => [...prev, trimmed]);
    }
    setTopicInput("");
  };

  const removeTopic = (topicToRemove) => {
    setTopics((prev) => prev.filter((t) => t !== topicToRemove));
  };

  // Details array handlers
  const addDetailRow = () => {
    setDetails((prev) => [...prev, ""]);
  };

  const updateDetailAt = (index, value) => {
    setDetails((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
  };

  const removeDetailRow = (index) => {
    setDetails((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : [""]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanedDetails = details.map((d) => d.trim()).filter(Boolean);

    if (topics.length === 0) {
      setError("Please add at least one topic.");
      return;
    }
    if (cleanedDetails.length === 0) {
      setError("Please add at least one course highlight/detail.");
      return;
    }

    const updatedPayload = {
      ...formData,
      seatsLeft: Number(formData.seatsLeft),
      topics,
      details: cleanedDetails,
      imageFile, // If uploading a new image file to your backend/storage
    };

    try {
      setIsSubmitting(true);
      if (typeof onSave === "function") {
        await onSave(updatedPayload, course);
      }
      setIsSubmitted(true);
      setOpen(false);
    } catch (err) {
      setError(err?.message || "Failed to update course.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger || (
            <Button
              type="button"
              className="w-full rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              Edit
            </Button>
          )
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
            <DialogDescription>
              Update course details, schedule, topics, and highlights. Click
              save changes when you're done.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="space-y-4">
            {/* Title, Category & Level */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <Label htmlFor="edit-course-title">Course Title *</Label>
                <Input
                  id="edit-course-title"
                  required
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Linux Administration & Docker Containers"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-course-category">Category *</Label>
                <select
                  id="edit-course-category"
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {!CATEGORIES.includes(formData.category) &&
                    formData.category && (
                      <option value={formData.category}>
                        {formData.category}
                      </option>
                    )}
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <Label htmlFor="edit-course-level">Difficulty Level *</Label>
                <select
                  id="edit-course-level"
                  value={formData.level}
                  onChange={(e) => updateField("level", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Description */}
            <Field>
              <Label htmlFor="edit-course-description">Description *</Label>
              <textarea
                id="edit-course-description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Deploy scalable microservices using Ubuntu Server, Docker Compose, and automated CI/CD workflows."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </Field>

            {/* Course Cover Image & Alt Text */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <Label htmlFor="edit-course-image-file">
                  Course Cover Image *
                </Label>

                <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-400 sm:w-44">
                    {imagePreviewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imagePreviewUrl}
                        alt={formData.imageAlt || "Course cover preview"}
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
                        id="edit-course-image-file"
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
                        : "PNG, JPG, or WEBP up to 5 MB (16:9 recommended)."}
                    </p>
                  </div>
                </div>
              </div>

              <Field>
                <Label htmlFor="edit-course-image-alt">Image Alt Text *</Label>
                <Input
                  id="edit-course-image-alt"
                  required
                  value={formData.imageAlt}
                  onChange={(e) => updateField("imageAlt", e.target.value)}
                  placeholder="Linux terminal and Docker microservices workstation"
                  className="bg-white"
                />
              </Field>
            </div>

            {/* Duration, Schedule, Seats, Instructor */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <Label htmlFor="edit-course-duration">Duration *</Label>
                <Input
                  id="edit-course-duration"
                  required
                  value={formData.duration}
                  onChange={(e) => updateField("duration", e.target.value)}
                  placeholder="e.g. 8 Weeks"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-course-schedule">Schedule *</Label>
                <Input
                  id="edit-course-schedule"
                  required
                  value={formData.schedule}
                  onChange={(e) => updateField("schedule", e.target.value)}
                  placeholder="e.g. Tue & Thu • 4:00 PM"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-course-seats">Seats Available *</Label>
                <Input
                  id="edit-course-seats"
                  type="number"
                  min={1}
                  required
                  value={formData.seatsLeft}
                  onChange={(e) => updateField("seatsLeft", e.target.value)}
                  placeholder="e.g. 7"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-course-instructor">Instructor *</Label>
                <Input
                  id="edit-course-instructor"
                  required
                  value={formData.instructor}
                  onChange={(e) => updateField("instructor", e.target.value)}
                  placeholder="e.g. Rafiqul Islam"
                />
              </Field>
            </div>

            {/* Topics Array Input */}
            <Field>
              <Label htmlFor="edit-course-topic-input">Topics *</Label>
              <div className="flex gap-2">
                <Input
                  id="edit-course-topic-input"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTopic();
                    }
                  }}
                  placeholder="e.g. Ubuntu CLI, Docker, Nginx, GitHub Actions"
                />
                <button
                  type="button"
                  onClick={addTopic}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>

              {topics.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {topics.map((topic) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <span>{topic}</span>
                      <button
                        type="button"
                        onClick={() => removeTopic(topic)}
                        aria-label={`Remove ${topic}`}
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
                <Label>Course Details / Highlights *</Label>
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
                      placeholder={`Highlight ${index + 1} (e.g. Configure Ubuntu servers, SSH hardening & Nginx)`}
                      aria-label={`Course detail ${index + 1}`}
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

          {isSubmitted && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
            >
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              <span>Course updated successfully!</span>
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