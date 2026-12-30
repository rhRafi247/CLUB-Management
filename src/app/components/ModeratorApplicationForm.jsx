"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Hash,
  Loader2,
  Send,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const STATUS_BADGE = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

const STATUS_LABEL = {
  pending: "Pending Admin Approval",
  approved: "Approved as Moderator",
  rejected: "Rejected",
};

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ModeratorApplicationForm({
  user,
  initialApplications = [],
}) {
  const router = useRouter();
  const session = useSession();

  const [applications, setApplications] = useState(initialApplications);
  const [motivation, setMotivation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const latestApplication = applications[0] ?? null;
  const latestStatus = latestApplication?.status;
  const isPending = latestStatus === "pending";
  const isApproved = latestStatus === "approved";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || isPending || isApproved) return;

    if (motivation.trim().length < 15) {
      setErrorMsg(
        "Please explain why you want to become a moderator (at least 15 characters)."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/moderator-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          motivation: motivation.trim(),
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Failed to submit application");
      }

      if (result?.application) {
        setApplications((prev) => [result.application, ...prev]);
      }

      setMotivation("");
      setSuccessMsg(
        result?.message ||
          "Your moderator application has been submitted for admin review."
      );

      if (typeof session?.refetch === "function") {
        await session.refetch();
      }
      router.refresh();
    } catch (error) {
      setErrorMsg(error.message || "Failed to submit application");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Award className="size-3.5" aria-hidden="true" />
              <span>Student to Moderator Upgrade</span>
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              Become a Club Moderator
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Help manage courses, events, projects, and student cohorts at CPI
              ICT Hub. Once an admin approves your request, your account role
              automatically upgrades to Moderator.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs sm:grid-cols-4">
          <div>
            <span className="text-slate-500">Applicant</span>
            <p className="mt-0.5 font-semibold text-slate-900">
              {user?.name || "Student"}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Hash className="size-3" aria-hidden="true" />
              <span>Student ID</span>
            </span>
            <p className="mt-0.5 font-semibold text-slate-900">
              {user?.studentId || "Not set"}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Building2 className="size-3" aria-hidden="true" />
              <span>Department</span>
            </span>
            <p className="mt-0.5 font-semibold text-slate-900">
              {user?.department || "Not set"}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <GraduationCap className="size-3" aria-hidden="true" />
              <span>Semester</span>
            </span>
            <p className="mt-0.5 font-semibold text-slate-900">
              {user?.semester || "Not set"}
            </p>
          </div>
        </div>
      </section>

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <XCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {latestApplication && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {isPending ? (
                <Clock
                  className="size-5 text-amber-600"
                  aria-hidden="true"
                />
              ) : isApproved ? (
                <UserCheck
                  className="size-5 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="size-5 text-rose-600"
                  aria-hidden="true"
                />
              )}
              <h2 className="text-base font-bold text-slate-900">
                Current Application Status
              </h2>
            </div>

            <span
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                STATUS_BADGE[latestStatus] ||
                  "border-slate-200 bg-slate-100 text-slate-700"
              )}
            >
              {STATUS_LABEL[latestStatus] || latestStatus}
            </span>
          </div>

          <div className="mt-4 space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                Why you want to be a moderator &amp; what you would manage
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5" aria-hidden="true" />
                <span>Submitted {formatDate(latestApplication.createdAt)}</span>
              </span>
            </div>

            <p className="text-slate-700">{latestApplication.motivation}</p>

            {latestApplication.adminNote && (
              <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">
                  Admin Feedback:
                </span>{" "}
                {latestApplication.adminNote}
              </div>
            )}
          </div>

          {isPending && (
            <p className="mt-3 text-xs text-slate-500">
              Your request is waiting for admin review. Once approved, your
              dashboard will automatically switch to the Moderator Hub.
            </p>
          )}

          {isApproved && (
            <div className="mt-4">
              <Link
                href="/dashboard/moderator/overview"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
              >
                <span>Open Moderator Hub</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      )}

      {!isPending && !isApproved && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-blue-600" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              {latestStatus === "rejected"
                ? "Submit a New Moderator Application"
                : "Moderator Application Form"}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Tell admins how you can support club members and manage activities.
          </p>

          <div className="mt-5">
            <label
              htmlFor="moderator-motivation"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Why do you want to be a moderator &amp; what would you contribute?
              *
            </label>
            <textarea
              id="moderator-motivation"
              required
              rows={4}
              maxLength={1000}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              placeholder="Describe the workshops, courses, or club activities you would like to moderate..."
              className={inputClass}
            />
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              <span>
                {isSubmitting
                  ? "Submitting..."
                  : "Submit Moderator Application"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none";
