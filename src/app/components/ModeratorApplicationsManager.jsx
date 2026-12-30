"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Hash,
  Loader2,
  Mail,
  Phone,
  Search,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_BADGE = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name, email) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ModeratorApplicationsManager({
  initialApplications = [],
}) {
  const router = useRouter();
  const [applications, setApplications] = useState(initialApplications);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notesById, setNotesById] = useState({});
  const [processingId, setProcessingId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const counts = applications.reduce(
    (acc, item) => {
      const key = item.status || "pending";
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    },
    { pending: 0, approved: 0, rejected: 0 }
  );

  const query = searchQuery.trim().toLowerCase();
  const visibleApplications = applications.filter((item) => {
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;
    const matchesQuery =
      !query ||
      (item.name || "").toLowerCase().includes(query) ||
      (item.email || "").toLowerCase().includes(query) ||
      (item.studentId || "").toLowerCase().includes(query) ||
      (item.expertise || "").toLowerCase().includes(query) ||
      (item.motivation || "").toLowerCase().includes(query) ||
      (item.department || "").toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const handleReview = async (applicationId, action) => {
    if (!applicationId || processingId) return;

    setProcessingId(applicationId);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/moderator-applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: applicationId,
          action,
          adminNote: notesById[applicationId] || "",
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Failed to review application");
      }

      if (result?.application) {
        setApplications((prev) =>
          prev.map((item) =>
            item.id === applicationId ? result.application : item
          )
        );
      }

      setSuccessMsg(
        result?.message ||
          (action === "approve"
            ? "Applicant upgraded to Moderator."
            : "Moderator application rejected.")
      );
      router.refresh();
    } catch (error) {
      setErrorMsg(error.message || "Failed to review application");
    } finally {
      setProcessingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Moderator Applications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review student requests to become moderators. Approving a request
            immediately upgrades the student&apos;s role to Moderator.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Requests</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {applications.length}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-xs">
          <p className="text-xs font-medium text-amber-700">Pending Review</p>
          <p className="mt-1 text-2xl font-bold text-amber-900">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-xs">
          <p className="text-xs font-medium text-emerald-700">
            Approved Moderators
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-900">
            {counts.approved}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 shadow-xs">
          <p className="text-xs font-medium text-rose-700">Rejected</p>
          <p className="mt-1 text-2xl font-bold text-rose-900">
            {counts.rejected}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, ID, note..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3.5 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <XCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {visibleApplications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <UserCheck
            className="mx-auto size-10 text-slate-300"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No moderator applications found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Student applications to become moderators will appear here for
            review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visibleApplications.map((app) => {
            const isPending = app.status === "pending";
            const isBusy = processingId === app.id;

            return (
              <article
                key={app.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3.5">
                    {app.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={app.image}
                        alt={app.name || "Applicant"}
                        className="size-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-sm font-bold text-indigo-700">
                        {getInitials(app.name, app.email)}
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900">
                          {app.name || "Unnamed Student"}
                        </h2>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                            STATUS_BADGE[app.status] ||
                              "border-slate-200 bg-slate-100 text-slate-700"
                          )}
                        >
                          {app.status}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        {app.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="size-3.5" aria-hidden="true" />
                            <span>{app.email}</span>
                          </span>
                        )}
                        {app.studentId && (
                          <span className="inline-flex items-center gap-1">
                            <Hash className="size-3.5" aria-hidden="true" />
                            <span>ID: {app.studentId}</span>
                          </span>
                        )}
                        {app.department && (
                          <span className="inline-flex items-center gap-1">
                            <Building2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            <span>{app.department}</span>
                          </span>
                        )}
                        {app.semester && (
                          <span className="inline-flex items-center gap-1">
                            <GraduationCap
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            <span>{app.semester}</span>
                          </span>
                        )}
                        {app.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3.5" aria-hidden="true" />
                            <span>{app.phone}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="size-3.5" aria-hidden="true" />
                    <span>Applied {formatDate(app.createdAt)}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
                  {(app.expertise || app.portfolioUrl) && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {app.expertise && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          <Sparkles className="size-3.5" aria-hidden="true" />
                          <span>{app.expertise}</span>
                        </span>
                      )}

                      {app.portfolioUrl && (
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          <span>Portfolio / GitHub</span>
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}

                  {app.experience && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Skills &amp; Experience
                      </p>
                      <p className="mt-0.5 text-slate-700">{app.experience}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Motivation &amp; Plan
                    </p>
                    <p className="mt-0.5 text-slate-700">{app.motivation}</p>
                  </div>
                </div>

                {isPending ? (
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <input
                      type="text"
                      maxLength={400}
                      disabled={isBusy}
                      value={notesById[app.id] || ""}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional admin note or feedback..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:max-w-sm"
                    />

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={Boolean(processingId)}
                        onClick={() => handleReview(app.id, "reject")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle className="size-3.5" aria-hidden="true" />
                        )}
                        <span>Reject</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(processingId)}
                        onClick={() => handleReview(app.id, "approve")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <CheckCircle2
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        )}
                        <span>Approve as Moderator</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" aria-hidden="true" />
                      <span>
                        Reviewed by {app.reviewedBy || "Admin"} on{" "}
                        {formatDate(app.reviewedAt)}
                      </span>
                    </span>
                    {app.adminNote && (
                      <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
                        Note: {app.adminNote}
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
