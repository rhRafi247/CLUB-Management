"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { addGalleryItem } from "@/lib/action/course";
import { resizeImageToDataUrl } from "@/lib/image-utils";

const GALLERY_CATEGORIES = ["Hackathon", "Workshop", "Seminar", "Exhibition"];

export default function AddGalleryPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    category: GALLERY_CATEGORIES[0],
    description: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Please enter a title and description.");
      return;
    }
    if (!imageFile) {
      setError("Please upload a gallery photo.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const imageUrl = await resizeImageToDataUrl(imageFile, 960);

      await addGalleryItem({
        title: formData.title.trim(),
        category: formData.category,
        description: formData.description.trim(),
        imageUrl,
      });

      setFormData({
        title: "",
        category: GALLERY_CATEGORIES[0],
        description: "",
      });
      removeImage();
      setIsSubmitted(true);
      router.refresh();
    } catch (err) {
      setError(err?.message || "Failed to add gallery photo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/dashboard/moderator/all-gallery"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to All Gallery</span>
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Add Gallery Photo
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload event highlights and campus lab moments to the club gallery.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <div>
          <label
            htmlFor="gallery-title"
            className="block text-sm font-medium text-slate-700"
          >
            Title *
          </label>
          <input
            id="gallery-title"
            required
            value={formData.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="e.g. Annual Intra-College Hackathon"
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="gallery-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <select
            id="gallery-category"
            value={formData.category}
            onChange={(e) => updateField("category", e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          >
            {GALLERY_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="gallery-description"
            className="block text-sm font-medium text-slate-700"
          >
            Caption / Description *
          </label>
          <textarea
            id="gallery-description"
            rows={3}
            required
            value={formData.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Briefly describe this moment..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <label
            htmlFor="gallery-image-file"
            className="block text-sm font-semibold text-slate-800"
          >
            Photo *
          </label>
          <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-400 sm:w-44">
              {imagePreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreviewUrl}
                  alt="Gallery preview"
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
                  id="gallery-image-file"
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
                  <span>{imageFile ? "Change Photo" : "Upload from PC"}</span>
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
            <span>Gallery photo added successfully!</span>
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
          <span>{isSubmitting ? "Uploading..." : "Add to Gallery"}</span>
        </button>
      </form>
    </section>
  );
}
