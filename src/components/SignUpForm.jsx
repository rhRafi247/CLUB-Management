"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import BrandLogo from "@/components/BrandLogo";
import { DEPARTMENTS, SEMESTERS } from "@/data/studentOptions";

const ROLE_OPTIONS = [
  {
    value: "student",
    label: "Student",
    hint: "Enroll in cohorts & access Student LMS",
  },
  {
    value: "mentor",
    label: "Mentor",
    hint: "Lead skill tracks & review projects",
  },
  {
    value: "admin",
    label: "Admin",
    hint: "Manage club operations & console",
  },
];

const INITIAL_FORM = {
  fullName: "",
  studentId: "",
  email: "",
  phone: "",
  department: "",
  semester: "",
  role: "student",
  password: "",
  confirmPassword: "",
};

export default function SignUpForm() {
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submittedUser, setSubmittedUser] = useState(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must be smaller than 5 MB.");
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    setImageFile(file);
    setImagePreviewUrl(previewUrl);
    if (error) setError("");
  };

  const removeImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.fullName.trim() ||
      !formData.studentId.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.department ||
      !formData.semester ||
      !formData.role ||
      !formData.password
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!imageFile) {
      setError("Please upload a profile image to complete registration.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Ready to send as FormData to your sign-up API endpoint later
    setSubmittedUser({
      fullName: formData.fullName.trim(),
      studentId: formData.studentId.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department,
      semester: formData.semester,
      role: formData.role,
      imageName: imageFile.name,
      previewUrl: imagePreviewUrl,
    });
  };

  const resetForm = () => {
    setSubmittedUser(null);
    setFormData(INITIAL_FORM);
    removeImage();
    setError("");
  };

  return (
    <section className="bg-gradient-to-br from-slate-50/80 via-white to-blue-50/60 py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-10 lg:px-8">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-blue-800 uppercase">
            <Sparkles className="size-3.5 text-blue-600" aria-hidden="true" />
            <span>CPI ICT Hub Membership</span>
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Create Your{" "}
            <span className="text-blue-600">CPI ICT Hub Account</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            Join 450+ CPI Polytechnic builders to enroll in skill cohorts,
            register for hackathons, and showcase your projects.
          </p>

          <div className="mt-8 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <BrandLogo />
            <ul className="space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-blue-600"
                  aria-hidden="true"
                />
                <span>
                  Access Student LMS, cohort assignments, and mentor code
                  reviews.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <UserCheck
                  className="mt-0.5 size-4 shrink-0 text-blue-600"
                  aria-hidden="true"
                />
                <span>
                  Role-based dashboard for Students, Mentors, and Club Admins.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-blue-600"
                  aria-hidden="true"
                />
                <span>
                  Verified CPI Polytechnic profile for events and certificates.
                </span>
              </li>
            </ul>

            <p className="border-t border-slate-100 pt-4 text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {submittedUser ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="size-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Account Ready!
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Registration details captured for{" "}
                <span className="font-semibold text-slate-900">
                  {submittedUser.fullName}
                </span>
                . Connect your backend API to complete account creation.
              </p>

              <div className="mx-auto mt-6 max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left">
                <div className="flex items-center gap-4">
                  {submittedUser.previewUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={submittedUser.previewUrl}
                      alt={submittedUser.fullName}
                      className="size-16 rounded-full border-2 border-white object-cover shadow-xs"
                    />
                  )}
                  <div>
                    <p className="text-base font-bold text-slate-900">
                      {submittedUser.fullName}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800 capitalize">
                      Role: {submittedUser.role}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">
                      Student ID:
                    </span>{" "}
                    {submittedUser.studentId}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Department:
                    </span>{" "}
                    {submittedUser.department}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Semester:
                    </span>{" "}
                    {submittedUser.semester}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Email:</span>{" "}
                    {submittedUser.email}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Image File:
                    </span>{" "}
                    {submittedUser.imageName}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Register Another
                </button>
                <Link
                  href="/sign-in"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Go to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Member Registration Form
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select your role, upload a profile photo, and enter your
                  academic details.
                </p>
              </div>

              {/* Profile Image Upload */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <label
                  htmlFor="signup-image"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Profile Image *
                </label>

                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-slate-300 bg-white text-slate-400">
                    {imagePreviewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imagePreviewUrl}
                        alt="Profile preview"
                        className="size-full object-cover"
                      />
                    ) : (
                      <Camera className="size-6" aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        id="signup-image"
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
                          {imageFile ? "Change Photo" : "Upload Photo"}
                        </span>
                      </button>

                      {imageFile && (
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
                        : "PNG, JPG, or WEBP up to 5 MB."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <span className="block text-sm font-semibold text-slate-800">
                  Account Role *
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {ROLE_OPTIONS.map((option) => {
                    const selected = formData.role === option.value;
                    return (
                      <label
                        key={option.value}
                        className={cn(
                          "cursor-pointer rounded-xl border p-3 transition-all",
                          selected
                            ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/15"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        )}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={option.value}
                          checked={selected}
                          onChange={(e) => updateField("role", e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900">
                            {option.label}
                          </span>
                          <span
                            className={cn(
                              "size-4 rounded-full border-2",
                              selected
                                ? "border-blue-600 bg-blue-600 shadow-[inset_0_0_0_3px_white]"
                                : "border-slate-300"
                            )}
                          />
                        </div>
                        <p className="mt-1 text-xs leading-snug text-slate-500">
                          {option.hint}
                        </p>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-fullname"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Full Name *
                  </label>
                  <input
                    id="signup-fullname"
                    required
                    value={formData.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="e.g. Md. Rakibul Hasan"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-student-id"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Roll / Student ID *
                  </label>
                  <input
                    id="signup-student-id"
                    required
                    value={formData.studentId}
                    onChange={(e) => updateField("studentId", e.target.value)}
                    placeholder="e.g. 654321"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-email"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Email Address *
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="student@cpi.edu.bd"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="signup-phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="e.g. 017XXXXXXXX"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-department"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Department *
                  </label>
                  <select
                    id="signup-department"
                    required
                    value={formData.department}
                    onChange={(e) => updateField("department", e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  >
                    <option value="">Select department</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="signup-semester"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Semester *
                  </label>
                  <select
                    id="signup-semester"
                    required
                    value={formData.semester}
                    onChange={(e) => updateField("semester", e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  >
                    <option value="">Select semester</option>
                    {SEMESTERS.map((semester) => (
                      <option key={semester} value={semester}>
                        {semester}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Password *
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={formData.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="h-10 w-full rounded-lg border border-slate-200 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Confirm Password *
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        updateField("confirmPassword", e.target.value)
                      }
                      placeholder="Re-enter password"
                      className="h-10 w-full rounded-lg border border-slate-200 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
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

              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Create Account
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
