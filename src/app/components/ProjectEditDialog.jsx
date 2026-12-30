"use client";

import { useRef, useState } from "react";
import {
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
import { SEMESTERS } from "@/data/studentOptions";

const PROJECT_CATEGORIES = [
  "Web & Full-Stack",
  "Web & IoT",
  "IoT & Robotics",
  "Utility & SaaS",
];

const PROJECT_STATUSES = ["Production", "Prototype", "Open Source"];

const buildForm = (project) => ({
  title: project?.title || "",
  category: project?.category || PROJECT_CATEGORIES[0],
  status: project?.status || PROJECT_STATUSES[0],
  author: project?.author || "",
  semester: project?.semester || "",
  description: project?.description || "",
  imageSrc: project?.imageSrc || "",
  imageAlt: project?.imageAlt || "",
  githubUrl: project?.githubUrl || "",
  demoUrl: project?.demoUrl || "",
});

export default function ProjectEditDialog({ project, onSave, trigger }) {
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState(() => buildForm(project));
  const [tags, setTags] = useState(() =>
    Array.isArray(project?.tags) ? project.tags : []
  );
  const [tagInput, setTagInput] = useState("");
  const [details, setDetails] = useState(() =>
    Array.isArray(project?.details) && project.details.length > 0
      ? project.details
      : [""]
  );

  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(
    project?.imageSrc || ""
  );
  const fileInputRef = useRef(null);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Re-sync from latest project data on open (avoids synchronous setState in useEffect).
  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      setFormData(buildForm(project));
      setTags(Array.isArray(project?.tags) ? project.tags : []);
      setDetails(
        Array.isArray(project?.details) && project.details.length > 0
          ? project.details
          : [""]
      );
      setImagePreviewUrl(project?.imageSrc || "");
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

    if (
      !formData.title.trim() ||
      !formData.author.trim() ||
      !formData.description.trim()
    ) {
      setError("Please fill in title, author/team, and description.");
      return;
    }

    const payload = {
      ...formData,
      title: formData.title.trim(),
      author: formData.author.trim(),
      semester: formData.semester.trim(),
      description: formData.description.trim(),
      imageAlt: formData.imageAlt.trim() || formData.title.trim(),
      githubUrl: formData.githubUrl.trim(),
      demoUrl: formData.demoUrl.trim(),
      tags,
      details: cleanDetails,
      imageFile,
    };

    try {
      setIsSubmitting(true);
      if (typeof onSave === "function") {
        await onSave(payload, project);
      }
      setOpen(false);
    } catch (err) {
      setError(err?.message || "Failed to update project.");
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
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update project details, links, tags, and cover image. Click save
              changes when you are done.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <Label htmlFor="edit-project-title">Project Title *</Label>
                <Input
                  id="edit-project-title"
                  required
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Smart Attendance & Lab Tracker"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-project-category">Category *</Label>
                <select
                  id="edit-project-category"
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {formData.category &&
                    !PROJECT_CATEGORIES.includes(formData.category) && (
                      <option value={formData.category}>
                        {formData.category}
                      </option>
                    )}
                  {PROJECT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <Label htmlFor="edit-project-status">Status *</Label>
                <select
                  id="edit-project-status"
                  value={formData.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {formData.status &&
                    !PROJECT_STATUSES.includes(formData.status) && (
                      <option value={formData.status}>{formData.status}</option>
                    )}
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <Label htmlFor="edit-project-author">Author / Team *</Label>
                <Input
                  id="edit-project-author"
                  required
                  value={formData.author}
                  onChange={(e) => updateField("author", e.target.value)}
                  placeholder="e.g. Team Pulse (CST 7th)"
                />
              </Field>

              <Field>
                <Label htmlFor="edit-project-semester">Semester</Label>
                <select
                  id="edit-project-semester"
                  value={formData.semester}
                  onChange={(e) => updateField("semester", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="">Select semester</option>
                  {formData.semester &&
                    !SEMESTERS.includes(formData.semester) && (
                      <option value={formData.semester}>
                        {formData.semester}
                      </option>
                    )}
                  {SEMESTERS.map((semester) => (
                    <option key={semester} value={semester}>
                      {semester}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field>
              <Label htmlFor="edit-project-description">Description *</Label>
              <textarea
                id="edit-project-description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Brief overview of what the project does and who it helps."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </Field>

            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <Label htmlFor="edit-project-image-file">Cover Image</Label>

                <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-400 sm:w-44">
                    {imagePreviewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imagePreviewUrl}
                        alt={formData.imageAlt || "Project cover preview"}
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
                        id="edit-project-image-file"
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
                <Label htmlFor="edit-project-image-alt">Image Alt Text</Label>
                <Input
                  id="edit-project-image-alt"
                  value={formData.imageAlt}
                  onChange={(e) => updateField("imageAlt", e.target.value)}
                  placeholder="Describe the project screenshot or photo"
                  className="bg-white"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <Label htmlFor="edit-project-github">GitHub URL</Label>
                <Input
                  id="edit-project-github"
                  type="url"
                  value={formData.githubUrl}
                  onChange={(e) => updateField("githubUrl", e.target.value)}
                  placeholder="https://github.com/..."
                />
              </Field>

              <Field>
                <Label htmlFor="edit-project-demo">Live Demo URL</Label>
                <Input
                  id="edit-project-demo"
                  type="url"
                  value={formData.demoUrl}
                  onChange={(e) => updateField("demoUrl", e.target.value)}
                  placeholder="https://..."
                />
              </Field>
            </div>

            <Field>
              <Label htmlFor="edit-project-tag-input">Tech Stack / Tags</Label>
              <div className="flex gap-2">
                <Input
                  id="edit-project-tag-input"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="e.g. React, Node.js, ESP8266"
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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Key Highlights</Label>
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
                      placeholder={`Highlight ${index + 1}`}
                      aria-label={`Project highlight ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeDetailRow(index)}
                      aria-label={`Remove highlight ${index + 1}`}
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
