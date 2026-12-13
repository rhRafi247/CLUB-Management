"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import CourseEditDialog from "./CourseEditDialog";
import { updateCourse } from "@/lib/action/course";
import { resizeImageToDataUrl } from "@/lib/image-utils";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CourseCard({ course, onCompleted, onSaved }) {
  const router = useRouter();
  const [isCompleting, setIsCompleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const getCourseId = () =>
    typeof course?._id === "object" && course?._id?.$oid
      ? course._id.$oid
      : course?._id;

  const handleSave = async (payload) => {
    const courseId = getCourseId();
    if (!courseId) throw new Error("Course ID is missing");

    const { imageFile, ...rest } = payload;

    // A newly picked file becomes a base64 data URL; otherwise keep/remove
    // the existing imageSrc exactly as the dialog left it.
    const imageSrc = imageFile
      ? await resizeImageToDataUrl(imageFile, 960)
      : rest.imageSrc;

    await updateCourse(courseId, { ...rest, imageSrc });

    if (typeof onSaved === "function") {
      await onSaved();
    }
    router.refresh();
  };

  const handleComplete = async () => {
    const courseId =
      typeof course?._id === "object" && course?._id?.$oid
        ? course._id.$oid
        : course?._id;

    if (!courseId || isCompleting) return;

    setIsCompleting(true);
    setErrorMsg("");

    try {
      const { _id, ...courseWithoutId } = course;

      // ১. আগে নতুন কালেকশনে (completedCourse) POST করা
      const postRes = await fetch(`${API_BASE_URL}/completed-courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...courseWithoutId,
          originalCourseId: _id || courseId,
          status: "completed",
          completedAt: new Date().toISOString(),
        }),
      });

      if (!postRes.ok) {
        throw new Error("Failed to add course to completed collection");
      }

      // ২. POST সফল হলে পুরনো কালেকশন (courses) থেকে DELETE করা
      const deleteRes = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        method: "DELETE",
      });

      if (!deleteRes.ok) {
        throw new Error("Saved to completed, but failed to delete course");
      }

      // ৩. প্যারেন্ট স্টেট আপডেট — কার্ডটি স্টেট থেকে বাদ গেলেই সরিয়ে যাবে,
      // পুরো পেজ রিলোড করার দরকার নেই
      if (typeof onCompleted === "function") {
        onCompleted(courseId);
      }
    } catch (error) {
      console.error("Error completing course:", error);
      setErrorMsg(error.message || "Something went wrong");
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        {course.imageSrc && (
          <img
            src={course.imageSrc}
            alt={course.imageAlt || course.title}
            className="h-48 w-full object-cover"
          />
        )}

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {course.category || "Course"}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {course.seatsLeft ?? 0} seats left
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold text-slate-900 line-clamp-1">
            {course.title}
          </h3>

          <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
            {course.description}
          </p>

          <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <p>
              <span className="font-semibold text-slate-700">Instructor:</span>{" "}
              {course.instructor || "-"}
            </p>
            <p>
              <span className="font-semibold text-slate-700">Duration:</span>{" "}
              {course.duration || "-"} • {course.schedule || "-"}
            </p>
          </div>

          {errorMsg && (
            <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {errorMsg}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50/70 p-4">
        <CourseEditDialog course={course} onSave={handleSave} />

        <button
          type="button"
          disabled={isCompleting}
          onClick={handleComplete}
          className="cursor-pointer rounded-xl bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isCompleting ? "Completing..." : "Complete"}
        </button>
      </div>
    </div>
  );
}