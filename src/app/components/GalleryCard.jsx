"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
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
import GalleryEditDialog from "./GalleryEditDialog";
import { deleteGalleryItem, updateGalleryItem } from "@/lib/action/course";
import { resizeImageToDataUrl } from "@/lib/image-utils";

export default function GalleryCard({ item }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const itemId = String(item?.id || item?._id || "");
  const photoSrc = item?.imageUrl || item?.imageSrc || "";

  const handleSaved = async (payload) => {
    const { imageFile, ...rest } = payload;

    const imageUrl = imageFile
      ? await resizeImageToDataUrl(imageFile, 960)
      : rest.imageUrl;

    await updateGalleryItem(itemId, { ...rest, imageUrl });
    router.refresh();
  };

  const handleDelete = async () => {
    if (isDeleting || !itemId) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteGalleryItem(itemId);
      router.refresh();
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete gallery item.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {photoSrc ? (
        <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt={item.title || "Gallery photo"}
            className="size-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {item.category || "Gallery"}
        </span>

        <h3 className="mt-3 text-base leading-snug font-bold text-slate-900">
          {item.title}
        </h3>

        {item.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {item.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
        <GalleryEditDialog
          item={item}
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
              <DialogTitle>Delete this gallery photo?</DialogTitle>
              <DialogDescription>
                This permanently removes the photo from the gallery. This action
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
                  <Loader2
                    className="mr-2 size-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>{isDeleting ? "Deleting..." : "Delete photo"}</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </article>
  );
}

