"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Edit3,
  GraduationCap,
  Hash,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Save,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { clearJwtCache } from "@/lib/action/course";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { resizeImageToDataUrl } from "@/lib/image-utils";
import { DEPARTMENTS, SEMESTERS } from "@/data/studentOptions";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE_SIZE = 8 * 1024 * 1024;

function toProfileState(user = {}) {
  return {
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? "",
    studentId: user.studentId ?? "",
    phone: user.phone ?? "",
    department: user.department ?? "",
    semester: user.semester ?? "",
    emailVerified: Boolean(user.emailVerified),
    role: user.role ?? "student",
    createdAt: user.createdAt ?? "",
    updatedAt: user.updatedAt ?? "",
  };
}

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function maskEmail(email) {
  const value = String(email || "").trim();
  if (!value) return "";
  const atIndex = value.indexOf("@");
  if (atIndex === -1) {
    return `${value.slice(0, 2)}******`;
  }
  const local = value.slice(0, atIndex);
  const domain = value.slice(atIndex);
  const visible = local.slice(0, 2);
  return `${visible}******${domain}`;
}

function withCurrentValue(options, value) {
  if (!value || options.includes(value)) return options;
  return [value, ...options];
}

export default function ProfileForm({ user }) {
  const router = useRouter();
  const session = useSession();

  const [profile, setProfile] = useState(() => toProfileState(user));
  const [formData, setFormData] = useState(() => toProfileState(user));
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const activeData = isEditing ? formData : profile;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStartEditing = () => {
    setFormData(profile);
    setIsEditing(true);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose an image file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg("Image must be smaller than 8 MB.");
      return;
    }

    setErrorMsg("");
    setIsProcessingImage(true);

    try {
      const dataUrl = await resizeImageToDataUrl(file, 480);
      setFormData((prev) => ({ ...prev, image: dataUrl }));
    } catch {
      setErrorMsg("Could not process the selected image.");
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: "" }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (isSaving || isProcessingImage) return;

    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name) {
      setErrorMsg("Name is required.");
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setErrorMsg("Enter a valid email address.");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, name, email }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.message || "Failed to update profile");
      }

      const updated = toProfileState({
        ...formData,
        ...(result?.user ?? {}),
        name,
        email,
      });

      setProfile(updated);
      setFormData(updated);
      setIsEditing(false);
      setSuccessMsg("Profile updated successfully.");

      if (typeof session?.refetch === "function") {
        await session.refetch();
      }
      router.refresh();
    } catch (error) {
      setErrorMsg(error.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteDialog = () => {
    setDeleteError("");
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch("/api/profile", {
        method: "DELETE",
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.message || "Failed to delete account");
      }

      try {
        clearJwtCache();
        await fetch("/api/jwt", { method: "DELETE" }).catch(() => null);
        await signOut();
      } catch {
        // Account and session are already deleted on the server.
      }

      setIsDeleteDialogOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      setDeleteError(error.message || "Failed to delete account");
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="relative">
              {activeData.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeData.image}
                  alt={activeData.name || "Profile photo"}
                  className="size-20 rounded-2xl border border-slate-200 object-cover shadow-xs"
                />
              ) : (
                <div className="flex size-20 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-xl font-bold text-indigo-700">
                  {getInitials(activeData.name)}
                </div>
              )}

              {isEditing && (
                <>
                  <label
                    title="Upload photo"
                    className="absolute -right-2 -bottom-2 flex size-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition hover:bg-slate-50"
                  >
                    {isProcessingImage ? (
                      <Loader2
                        className="size-4 animate-spin text-blue-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Camera
                        className="size-4 text-blue-600"
                        aria-hidden="true"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={isProcessingImage}
                      className="sr-only"
                    />
                  </label>
                  {activeData.image && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      title="Remove photo"
                      className="absolute -bottom-2 -left-2 flex size-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-rose-600 shadow-xs transition hover:bg-rose-50"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200/80 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 capitalize">
                  <Shield className="size-3" aria-hidden="true" />
                  <span>{profile.role || "student"}</span>
                </span>
                {profile.emailVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="size-3" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                )}
              </div>

              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                {activeData.name || "Unnamed User"}
              </h1>

              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-slate-500">
                <Mail className="size-4 text-slate-400" aria-hidden="true" />
                <span>
                  {activeData.email ? maskEmail(activeData.email) : "No email"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEditing}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
              >
                <Edit3 className="size-4" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleCancel}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isProcessingImage}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {(errorMsg || successMsg) && (
          <div
            role={errorMsg ? "alert" : "status"}
            className={cn(
              "mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium",
              errorMsg
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            )}
          >
            {errorMsg ? (
              <Trash2 className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{errorMsg || successMsg}</span>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">
            Profile Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Name, phone, student ID, department, semester, and photo can be
            edited. Email is masked and role is managed by an admin.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <User className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Full Name</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                disabled={!isEditing}
                value={activeData.name}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Mail className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Email Address</span>
              </label>
              <input
                id="email"
                name="email"
                type="text"
                readOnly
                disabled
                value={activeData.email ? maskEmail(activeData.email) : ""}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="studentId"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Hash className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Student ID</span>
              </label>
              <input
                id="studentId"
                name="studentId"
                type="text"
                disabled={!isEditing}
                value={activeData.studentId}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Phone className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Phone Number</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                disabled={!isEditing}
                value={activeData.phone}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="department"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Building2
                  className="size-3.5 text-blue-600"
                  aria-hidden="true"
                />
                <span>Department</span>
              </label>
              <select
                id="department"
                name="department"
                disabled={!isEditing}
                value={activeData.department}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select department</option>
                {withCurrentValue(
                  DEPARTMENTS,
                  activeData.department
                ).map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="semester"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <GraduationCap
                  className="size-3.5 text-blue-600"
                  aria-hidden="true"
                />
                <span>Semester</span>
              </label>
              <select
                id="semester"
                name="semester"
                disabled={!isEditing}
                value={activeData.semester}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select semester</option>
                {withCurrentValue(SEMESTERS, activeData.semester).map(
                  (semester) => (
                    <option key={semester} value={semester}>
                      {semester}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Account Metadata
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Read-only account details
          </p>

          <dl className="mt-5 space-y-3.5 text-xs">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <dt className="inline-flex items-center gap-1 font-medium text-slate-500">
                <Shield className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Role</span>
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900 capitalize">
                {profile.role || "student"}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <dt className="inline-flex items-center gap-1 font-medium text-slate-500">
                <Calendar className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Created At</span>
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {formatDate(profile.createdAt)}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <dt className="inline-flex items-center gap-1 font-medium text-slate-500">
                <Calendar className="size-3.5 text-blue-600" aria-hidden="true" />
                <span>Updated At</span>
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {formatDate(profile.updatedAt)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
      </form>

      {profile.role === "student" && (
        <section className="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
                <Award className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Become a Club Moderator
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Want to help manage club tracks, events, and student cohorts at
                  CPI ICT Hub? Submit a moderator application for admin
                  approval.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/student/become-moderator"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <span>Apply for Moderator</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Delete Account
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Permanently delete your account and personal profile data. Once
                deleted, your account cannot be recovered.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving || isDeleting}
            onClick={handleOpenDeleteDialog}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <span>Delete Account</span>
          </button>
        </div>
      </section>

      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          if (isDeleting) return;
          setIsDeleteDialogOpen(open);
          if (!open) setDeleteError("");
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton={!isDeleting}>
          <DialogHeader>
            <div className="mb-1 flex size-11 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </div>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Delete Account?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-slate-600">
              Are you sure you want to permanently delete your account? This
              action cannot be undone, and your account data cannot be
              recovered.
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {deleteError}
            </div>
          )}

          <DialogFooter className="mt-2 sm:justify-end">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setIsDeleteDialogOpen(false)}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDeleting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              <span>{isDeleting ? "Deleting..." : "Confirm Delete"}</span>
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50/80 disabled:text-slate-700";
