"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  Calendar,
  GraduationCap,
  Hash,
  Mail,
  MessageSquareQuote,
  Phone,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { approveApplication, rejectApplication } from "@/lib/action/course";


const STATUS_STYLES = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

function formatAppliedDate(dateValue) {
  if (!dateValue) return null;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ApplicationCard({ application, onActionComplete }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    _id,
    courseTitle,
    courseId,
    fullName,
    studentId,
    email,
    phone,
    department,
    semester,
    motivation,
    status = "pending",
    appliedAt,
  } = application;

  const applicationId = typeof _id === "object" && _id?.$oid ? _id.$oid : _id;

  const normalizedStatus = String(status).toLowerCase();
  const statusClass =
    STATUS_STYLES[normalizedStatus] ??
    "border-slate-200 bg-slate-100 text-slate-700";
  const formattedDate = formatAppliedDate(appliedAt);

  const handleApprove = async () => {
    if (!applicationId || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await approveApplication(application);

      if (typeof onActionComplete === "function") {
        onActionComplete(applicationId, "approved");
      }

      router.refresh();
    } catch (error) {
      console.error("Approve error:", error);
      setErrorMsg(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!applicationId || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await rejectApplication(applicationId);

      if (typeof onActionComplete === "function") {
        onActionComplete(applicationId, "rejected");
      }

      router.refresh();
    } catch (error) {
      console.error("Reject error:", error);
      setErrorMsg(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <BookOpen className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base leading-snug font-bold text-slate-900">
                {courseTitle || "Untitled Course"}
              </h2>
              {courseId && (
                <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                  Course ID: {courseId}
                </p>
              )}
            </div>
          </div>

          <span
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
              statusClass
            )}
          >
            {status}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
              <User className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {fullName || "Unknown Student"}
              </p>
              <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Hash className="size-3 text-slate-400" aria-hidden="true" />
                <span>Roll / ID: {studentId || "N/A"}</span>
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-4 space-y-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Building2
              className="size-3.5 shrink-0 text-blue-600"
              aria-hidden="true"
            />
            <dt className="font-medium text-slate-500">Department:</dt>
            <dd className="truncate font-semibold text-slate-800">
              {department || "N/A"}
            </dd>
          </div>

          <div className="flex items-center gap-2">
            <GraduationCap
              className="size-3.5 shrink-0 text-blue-600"
              aria-hidden="true"
            />
            <dt className="font-medium text-slate-500">Semester:</dt>
            <dd className="font-semibold text-slate-800">
              {semester || "N/A"}
            </dd>
          </div>

          <div className="flex items-center gap-2">
            <Mail
              className="size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <dt className="sr-only">Email</dt>
            <dd className="truncate text-slate-700">{email || "N/A"}</dd>
          </div>

          <div className="flex items-center gap-2">
            <Phone
              className="size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <dt className="sr-only">Phone</dt>
            <dd className="text-slate-700">{phone || "N/A"}</dd>
          </div>
        </dl>

        {motivation && (
          <div className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/60 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <MessageSquareQuote
                className="size-3.5 text-blue-600"
                aria-hidden="true"
              />
              <span>Motivation</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {motivation}
            </p>
          </div>
        )}

        {errorMsg && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {errorMsg}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleApprove}
            className="flex-1 cursor-pointer rounded-xl border border-emerald-200/90 bg-linear-to-b from-emerald-500 to-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-600/25 transition duration-150 hover:from-emerald-600 hover:to-emerald-700 hover:shadow-lg hover:shadow-emerald-600/30 active:translate-y-px active:shadow-sm focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {isSubmitting ? "Processing..." : "Approve"}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleReject}
            className="flex-1 cursor-pointer rounded-xl border border-rose-200/90 bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow-sm shadow-rose-500/10 transition duration-150 hover:border-rose-300 hover:bg-rose-50/70 hover:text-rose-700 hover:shadow-md hover:shadow-rose-500/15 active:translate-y-px active:shadow-xs focus:ring-2 focus:ring-rose-500/40 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {isSubmitting ? "Processing..." : "Reject"}
          </button>
        </div>
      </div>

      {formattedDate && (
        <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-400">
          <Calendar className="size-3.5" aria-hidden="true" />
          <span>Applied on {formattedDate}</span>
        </div>
      )}
    </article>
  );
}