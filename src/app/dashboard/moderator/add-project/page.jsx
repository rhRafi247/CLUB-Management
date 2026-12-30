"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

const CATEGORIES = [
  "Web & Full-Stack",
  "Web & IoT",
  "IoT & Robotics",
  "Utility & SaaS",
];

const STATUSES = ["Production", "Prototype", "Open Source"];

export default function AddProjectPage() {
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    category: CATEGORIES[0],
    status: STATUSES[0],
    author: "",
    description: "",
    githubUrl: "",
    demoUrl: "",
  });
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
    if (isSubmitted) setIsSubmitted(false);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setError("");
    setIsSubmitted(false);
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
      .map((t) => t.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    setTags((prev) => Array.from(new Set([...prev, ...incoming])));
    setTagInput("");
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formData.title.trim() || !formData.author.trim() || !formData.description.trim()) {
      setError("Please fill in title, author/team, and description.");
      return;
    }
    if (!imageFile) {
      setError("Please upload a project cover image.");
      return;
    }

    setFormData({
      title: "",
      category: CATEGORIES[0],
      status: STATUSES[0],
      author: "",
      description: "",
      githubUrl: "",
      demoUrl: "",
    });
    setTags([]);
    setTagInput("");
    removeImage();
    setError("");
    setIsSubmitted(true);
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/dashboard/moderator/all-projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to All Projects</span>
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Add New Project
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish a student project to the CPI ICT Hub showcase.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="project-title"
              className="block text-sm font-medium text-slate-700"
            >
              Project Title *
            </label>
            <input
              id="project-title"
              required
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Smart Attendance & Lab Tracker"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="project-category"
              className="block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="project-category"
              value={formData.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="project-status"
              className="block text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <select
              id="project-status"
              value={formData.status}
              onChange={(e) => updateField("status", e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="project-author"
              className="block text-sm font-medium text-slate-700"
            >
              Student / Team Name *
            </label>
            <input
              id="project-author"
              required
              value={formData.author}
              onChange={(e) => updateField("author", e.target.value)}
              placeholder="e.g. Team Pulse (CST 7th)"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="project-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description *
          </label>
          <textarea
            id="project-description"
            rows={3}
            required
            value={formData.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe what the project does and the problem it solves..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <label
            htmlFor="project-image-file"
            className="block text-sm font-semibold text-slate-800"
          >
            Project Cover Image *
          </label>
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
                  id="project-image-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Upload className="size-3.5" aria-hidden="true" />
                  <span>{imageFile ? "Change Image" : "Upload from PC"}</span>
                </button>
                {imageFile && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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

        <div>
          <label
            htmlFor="project-tag-input"
            className="block text-sm font-medium text-slate-700"
          >
            Tech Stack Tags
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="project-tag-input"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="e.g. React, Node.js, ESP8266"
              className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
            <button
              type="button"
              onClick={addTag}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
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
                    onClick={() => setTags((p) => p.filter((t) => t !== tag))}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="project-github"
              className="block text-sm font-medium text-slate-700"
            >
              GitHub URL
            </label>
            <input
              id="project-github"
              type="url"
              value={formData.githubUrl}
              onChange={(e) => updateField("githubUrl", e.target.value)}
              placeholder="https://github.com/..."
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="project-demo"
              className="block text-sm font-medium text-slate-700"
            >
              Live Demo URL
            </label>
            <input
              id="project-demo"
              type="url"
              value={formData.demoUrl}
              onChange={(e) => updateField("demoUrl", e.target.value)}
              placeholder="https://..."
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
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
            <span>Project saved! Connect your projects API to persist it.</span>
          </p>
        )}

        <button
          type="submit"
          className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          Publish Project
        </button>
      </form>
    </section>
  );
}
