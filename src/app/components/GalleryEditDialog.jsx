"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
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

const GALLERY_CATEGORIES = ["Hackathon", "Workshop", "Seminar", "Exhibition"];

const getGalleryImage = (item) => item?.imageUrl || item?.imageSrc || "";

const buildForm = (item) => ({
  title: item?.title || "",
  category: item?.category || GALLERY_CATEGORIES[0],
  description: item?.description || "",
  imageUrl: getGalleryImage(item),
});

export default function GalleryEditDialog({ item, onSave, trigger }) {
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState(() => buildForm(item));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(() =>
    getGalleryImage(item)
  );
  const fileInputRef = useRef(null);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      setFormData(buildForm(item));
      setImagePreviewUrl(getGalleryImage(item));
      setImageFile(null);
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
    updateField("imageUrl", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Please enter a title and description.");
      return;
    }

    if (!imageFile && !formData.imageUrl) {
      setError("Please upload a gallery photo.");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      category: formData.category,
      description: formData.description.trim(),
      imageUrl: formData.imageUrl,
      imageFile,
    };

    try {
      setIsSubmitting(true);
      if (typeof onSave === "function") {
        await onSave(payload, item);
      }
      setOpen(false);
    } catch (err) {
      setError(err?.message || "Failed to update gallery item.");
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

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>Edit Gallery Photo</DialogTitle>
            <DialogDescription>
              Update the title, category, description, or photo and click save
              changes.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="space-y-4">
            <Field>
              <Label htmlFor="edit-gallery-title">Title *</Label>
              <Input
                id="edit-gallery-title"
                required
                value={formData.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Annual Intra-College Hackathon"
              />
            </Field>

            <Field>
              <Label htmlFor="edit-gallery-category">Category *</Label>
              <select
                id="edit-gallery-category"
                value={formData.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              >
                {formData.category &&
                  !GALLERY_CATEGORIES.includes(formData.category) && (
                    <option value={formData.category}>
                      {formData.category}
                    </option>
                  )}
                {GALLERY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>

            <Field>
              <Label htmlFor="edit-gallery-description">Description *</Label>
              <textarea
                id="edit-gallery-description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Briefly describe this moment..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </Field>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <Label htmlFor="edit-gallery-image-file">Photo *</Label>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex aspect-[16/9] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-white text-slate-400 sm:w-44">
                  {imagePreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreviewUrl}
                      alt={formData.title || "Gallery preview"}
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
                      id="edit-gallery-image-file"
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
                        {imagePreviewUrl ? "Change Photo" : "Upload from PC"}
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
                      : "PNG, JPG, or WEBP up to 5 MB. Leave as is to keep the current photo."}
                  </p>
                </div>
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

