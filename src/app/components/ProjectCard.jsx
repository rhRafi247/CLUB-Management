"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Code2,
  ExternalLink,
  Layers,
  Loader2,
  Pencil,
  Trash2,
  User,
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
import ProjectEditDialog from "./ProjectEditDialog";
import { deleteProject, updateProject } from "@/lib/action/course";
import { resizeImageToDataUrl } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  Production: "bg-emerald-100/80 text-emerald-900",
  Prototype: "bg-amber-100/80 text-amber-900",
  "Open Source": "bg-blue-100/80 text-blue-900",
};

export default function ProjectCard({ project }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const projectId = String(project?.id || project?._id || "");

  const handleSaved = async (payload) => {
    const { imageFile, ...rest } = payload;

    const imageSrc = imageFile
      ? await resizeImageToDataUrl(imageFile, 960)
      : rest.imageSrc;

    await updateProject(projectId, { ...rest, imageSrc });
    router.refresh();
  };

  const handleDelete = async () => {
    if (isDeleting || !projectId) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteProject(projectId);
      router.refresh();
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete project.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {project.imageSrc ? (
        <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.imageSrc}
            alt={project.imageAlt || project.title || "Project cover"}
            className="size-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {project.category || "Project"}
          </span>
          {project.status && (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                STATUS_STYLES[project.status] ?? "bg-slate-100 text-slate-700"
              )}
            >
              {project.status}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-base leading-snug font-bold text-slate-900">
          {project.title}
        </h3>

        {project.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {project.description}
          </p>
        )}

        {project.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tags.map((tag, tagIndex) => (
              <span
                key={`${tag}-${tagIndex}`}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto space-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 truncate">
              <User
                className="size-3.5 shrink-0 text-blue-600"
                aria-hidden="true"
              />
              <span className="truncate">
                {project.author || "CPI Student"}
              </span>
            </span>
            {project.semester && (
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <Layers className="size-3.5 text-slate-400" aria-hidden="true" />
                <span>{project.semester}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 font-semibold">
            <Link
              href={project.githubUrl || "https://github.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700"
            >
              <Code2 className="size-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </Link>
            <Link
              href={project.demoUrl || "https://github.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span>Demo</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
        <ProjectEditDialog
          project={project}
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
              <DialogTitle>Delete this project?</DialogTitle>
              <DialogDescription>
                This permanently removes the project from the showcase. This
                action cannot be undone.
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
                <span>{isDeleting ? "Deleting..." : "Delete project"}</span>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </article>
  );
}
