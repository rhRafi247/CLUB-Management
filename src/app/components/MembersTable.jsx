"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  GraduationCap,
  Loader2,
  Search,
  Shield,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { updateUserRole } from "@/lib/action/course";

const ROLE_OPTIONS = [
  {
    value: "student",
    label: "Student",
    badge: "border-slate-200 bg-slate-100 text-slate-700",
  },
  {
    value: "moderator",
    label: "Moderator",
    badge: "border-cyan-200 bg-cyan-50 text-cyan-800",
  },
  {
    value: "admin",
    label: "Admin",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
  },
];

function getRoleMeta(role) {
  return ROLE_OPTIONS.find((option) => option.value === role) ?? ROLE_OPTIONS[0];
}

function getInitials(name, email) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatJoined(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MembersTable({ members, currentUserId }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [roleOverrides, setRoleOverrides] = useState({});
  const [savingId, setSavingId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const resolvedMembers = members.map((member) => ({
    ...member,
    role: roleOverrides[member.id] ?? member.role,
  }));

  const roleCounts = resolvedMembers.reduce(
    (counts, member) => ({
      ...counts,
      [member.role]: (counts[member.role] ?? 0) + 1,
    }),
    {}
  );

  const query = searchQuery.trim().toLowerCase();
  const visibleMembers = resolvedMembers.filter((member) => {
    const matchesSearch =
      !query ||
      (member.name || "").toLowerCase().includes(query) ||
      (member.email || "").toLowerCase().includes(query) ||
      (member.studentId || "").toLowerCase().includes(query);
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleRoleChange = async (member, nextRole) => {
    if (nextRole === member.role || savingId) return;

    setErrorMsg("");
    setRoleOverrides((prev) => ({ ...prev, [member.id]: nextRole }));
    setSavingId(member.id);

    try {
      await updateUserRole(member.id, nextRole);
      router.refresh();
    } catch (error) {
      setRoleOverrides((prev) => {
        const next = { ...prev };
        delete next[member.id];
        return next;
      });
      setErrorMsg(error.message || "Failed to update role");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Members & Roles
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every account registered through Better Auth. Change a member role
            to grant the matching dashboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLE_OPTIONS.map((option) => (
            <span
              key={option.value}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                option.badge
              )}
            >
              {option.value === "admin" ? (
                <Shield className="size-3.5" aria-hidden="true" />
              ) : option.value === "moderator" ? (
                <GraduationCap className="size-3.5" aria-hidden="true" />
              ) : (
                <Users className="size-3.5" aria-hidden="true" />
              )}
              {option.label}: {roleCounts[option.value] ?? 0}
            </span>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name, email, or student ID..."
              aria-label="Search members"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="member-role-filter"
              className="text-xs font-medium text-slate-500"
            >
              Role
            </label>
            <select
              id="member-role-filter"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All roles</option>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100 md:hidden">
          {visibleMembers.length > 0 ? (
            visibleMembers.map((member) => {
              const meta = getRoleMeta(member.role);
              const isSelf = member.id === currentUserId;
              const isSaving = savingId === member.id;

              return (
                <div
                  key={`mobile-${member.id || member.email}`}
                  className="space-y-3 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                        {getInitials(member.name, member.email)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {member.name || "Unnamed member"}
                          {isSelf && (
                            <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                              You
                            </span>
                          )}
                        </p>
                        <p className="break-all text-xs text-slate-500">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    {member.emailVerified && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2
                          className="size-3"
                          aria-hidden="true"
                        />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div>
                      <span className="font-medium text-slate-700">
                        {member.department || "—"}
                      </span>
                      {member.semester && (
                        <span className="text-slate-400">
                          {" "}
                          • {member.semester}
                        </span>
                      )}
                      <span className="block text-[11px] text-slate-400">
                        Joined {formatJoined(member.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={member.role}
                        onChange={(event) =>
                          handleRoleChange(member, event.target.value)
                        }
                        disabled={isSelf || isSaving}
                        aria-label={`Role for ${member.name || member.email}`}
                        title={
                          isSelf
                            ? "You cannot change your own role"
                            : undefined
                        }
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none disabled:cursor-not-allowed disabled:opacity-70",
                          meta.badge
                        )}
                      >
                        {ROLE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {isSaving && (
                        <Loader2
                          className="size-4 animate-spin text-slate-400"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              No members match this search.
            </div>
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-4 py-3.5 lg:px-6">Member</th>
                <th className="px-4 py-3.5 lg:px-6">Department</th>
                <th className="px-4 py-3.5 lg:px-6">Joined</th>
                <th className="px-4 py-3.5 lg:px-6">Status</th>
                <th className="px-4 py-3.5 lg:px-6">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visibleMembers.length > 0 ? (
                visibleMembers.map((member) => {
                  const meta = getRoleMeta(member.role);
                  const isSelf = member.id === currentUserId;
                  const isSaving = savingId === member.id;

                  return (
                    <tr
                      key={member.id || member.email}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                            {getInitials(member.name, member.email)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {member.name || "Unnamed member"}
                              {isSelf && (
                                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-600">
                        {member.department || "—"}
                        {member.semester ? (
                          <span className="block text-slate-400">
                            {member.semester}
                          </span>
                        ) : null}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatJoined(member.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        {member.emailVerified ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Verified
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={member.role}
                            onChange={(event) =>
                              handleRoleChange(member, event.target.value)
                            }
                            disabled={isSelf || isSaving}
                            aria-label={`Role for ${member.name || member.email}`}
                            title={
                              isSelf
                                ? "You cannot change your own role"
                                : undefined
                            }
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none disabled:cursor-not-allowed disabled:opacity-70",
                              meta.badge
                            )}
                          >
                            {ROLE_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {isSaving && (
                            <Loader2
                              className="size-4 animate-spin text-slate-400"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    No members match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
