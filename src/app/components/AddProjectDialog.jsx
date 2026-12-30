"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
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
import { addProject } from "@/lib/action/course";
import { resizeImageToDataUrl } from "@/lib/image-utils";
import { SEMESTERS } from "@/data/studentOptions";

const PROJECT_CATEGORIES = [
  "Web & Full-Stack",
  "Web & IoT",
  "IoT & Robotics",
  "Utility & SaaS",
];

const PROJECT_STATUSES = ["Prototype", "Open Source", "Production"];

const buildInitialForm = (studentName, studentSemester) => ({
  title: "",
  category: PROJECT_CATEGORIES[0],
  status: PROJECT_STATUSES[0],
  author: studentName || "",
  semester: studentSemester || "",
  description: "",
  githubUrl: "",
  demoUrl: "",
});

export default function AddProjectDialog({
  studentName = "",
  studentEmail = "",
  studentId = "",
  studentSemester = "",
  onCreated,
  trigger,
}) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(() =>
    buildInitialForm(studentName, studentSemester)
  );
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [details, setDetails] = useState([""]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const resetForm = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setFormData(buildInitialForm(studentName, studentSemester));
    setTagInput("");
    setTags([]);
    setDetails([""]);
    setImageFile(null);
    setImagePreviewUrl("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      resetForm();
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

    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setError("");
  };

  const removeImage = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(null);
    setImagePreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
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
    if (isSubmitting) return;
    setError("");

    if (
      !formData.title.trim() ||
      !formData.author.trim() ||
      !formData.description.trim()
    ) {
      setError("Please fill in title, author/team name, and description.");
      return;
    }

    if (!imageFile) {
      setError("Please upload a project cover image.");
      return;
    }

    const cleanDetails = details.map((item) => item.trim()).filter(Boolean);

    try {
      setIsSubmitting(true);
      const imageSrc = await resizeImageToDataUrl(imageFile, 960);

      const payload = {
        title: formData.title.trim(),
        category: formData.category,
        status: formData.status,
        author: formData.author.trim(),
        authorEmail: studentEmail || undefined,
        studentId: studentId || undefined,
        semester: formData.semester.trim(),
        description: formData.description.trim(),
        imageSrc,
        imageAlt: formData.title.trim(),
        tags: tags.length > 0 ? tags : ["Student Build"],
        details: cleanDetails,
        githubUrl: formData.githubUrl.trim(),
        demoUrl: formData.demoUrl.trim(),
      };

      await addProject(payload);
      setOpen(false);
      if (typeof onCreated === "function") {
        onCreated();
      }
      router.refresh();
    } catch (err) {
      setError(err?.message || "Failed to publish project.");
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
              className="h-10 cursor-pointer gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Project</span>
            </Button>
          )
        }
      />

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>Add New Project</DialogTitle>
            <DialogDescription>
              Share your software, IoT, or open-source project on the CPI ICT
              Hub showcase.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <Label htmlFor="add-project-title">Project Title *</Label>
                <Input
                  id="add-project-title"
                  required
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Smart Attendance & Lab Tracker"
                />
              </Field>

              <Field>
                <Label htmlFor="add-project-category">Category</Label>
                <select
                  id="add-project-category"
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {PROJECT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <Label htmlFor="add-project-status">Status</Label>
                <select
                  id="add-project-status"
                  value={formData.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <Label htmlFor="add-project-author">Author / Team Name *</Label>
                <Input
                  id="add-project-author"
                  required
                  value={formData.author}
                  onChange={(e) => updateField("author", e.target.value)}
                  placeholder="e.g. Team Pulse (CST 7th)"
                />
              </Field>

              <Field>
                <Label htmlFor="add-project-semester">Semester</Label>
                <select
                  id="add-project-semester"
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
              <Label htmlFor="add-project-description">Description *</Label>
              <textarea
                id="add-project-description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe what your project does and the problem it solves..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </Field>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <Label htmlFor="add-project-image-file">
                Project Cover Image *
              </Label>
              <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-400 sm:w-44">
                  {imagePreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreviewUrl}
                      alt="Project preview"
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="size-6" aria-hidden="true" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={fileInputRef}
                      id="add-project-image-file"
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
                      : "PNG, JPG, or WEBP up to 5 MB."}
                  </p>
                </div>
              </div>
            </div>

            <Field>
              <Label htmlFor="add-project-tag-input">Tech Stack Tags</Label>
              <div className="flex gap-2">
                <Input
                  id="add-project-tag-input"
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
                        onClick={() =>
                          setTags((prev) => prev.filter((t) => t !== tag))
                        }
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
                <Label>Key Highlights (Optional)</Label>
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <Label htmlFor="add-project-github">GitHub URL</Label>
                <Input
                  id="add-project-github"
                  type="url"
                  value={formData.githubUrl}
                  onChange={(e) => updateField("githubUrl", e.target.value)}
                  placeholder="https://github.com/..."
                />
              </Field>
              <Field>
                <Label htmlFor="add-project-demo">Live Demo URL</Label>
                <Input
                  id="add-project-demo"
                  type="url"
                  value={formData.demoUrl}
                  onChange={(e) => updateField("demoUrl", e.target.value)}
                  placeholder="https://..."
                />
              </Field>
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
                <Loader2
                  className="mr-2 size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              <span>{isSubmitting ? "Publishing..." : "Publish Project"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
