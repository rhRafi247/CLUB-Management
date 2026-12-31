"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { resizeImageToDataUrl } from "@/lib/image-utils";
import { signIn, signUp } from "@/lib/auth-client";
import { clearJwtCache } from "@/lib/action/course";
import BrandLogo from "@/components/BrandLogo";
import { DEPARTMENTS, SEMESTERS } from "@/data/studentOptions";

const INITIAL_FORM = {
  fullName: "",
  studentId: "",
  email: "",
  phone: "",
  department: "",
  semester: "",
  password: "",
  confirmPassword: "",
};

export default function SignUpForm() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState("");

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

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.fullName.trim() ||
      !formData.studentId.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.department ||
      !formData.semester ||
      !formData.password
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!imageFile) {
      setError("Please upload a profile image to complete registration.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const imageDataUrl = await resizeImageToDataUrl(imageFile, 256);

      const { error: authError } = await signUp.email({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        image: imageDataUrl,
        studentId: formData.studentId.trim(),
        phone: formData.phone.trim(),
        department: formData.department,
        semester: formData.semester,
      });

      if (authError) {
        setError(authError.message || "Unable to create account. Please try again.");
        return;
      }

      clearJwtCache();
      await fetch("/api/jwt", { cache: "no-store" }).catch(() => null);

      setFormData(INITIAL_FORM);
      removeImage();
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating your account."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialSignIn = async (provider) => {
    if (isSubmitting || oauthProvider) return;

    setError("");
    setOauthProvider(provider);

    try {
      clearJwtCache();
      const { error: socialError } = await signIn.social({
        provider,
        callbackURL: "/",
      });

      if (socialError) {
        setError(
          socialError.message ||
            `Unable to continue with ${provider === "google" ? "Google" : "GitHub"}.`
        );
        setOauthProvider("");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Something went wrong with ${provider === "google" ? "Google" : "GitHub"} sign-in.`
      );
      setOauthProvider("");
    }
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
                  Role-based dashboard for Students, Moderators, and Club Admins.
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={isSubmitting || Boolean(oauthProvider)}
              onClick={() => handleSocialSignIn("google")}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {oauthProvider === "google" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.23 0-5.98-2.18-6.96-5.12H1.03v3.14C3.05 21.18 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.04 14.03A7.2 7.2 0 0 1 4.66 12c0-.7.13-1.39.38-2.03V6.83H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.17l4.01-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.03 6.83l4.01 3.14c.98-2.94 3.73-5.22 6.96-5.22Z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting || Boolean(oauthProvider)}
              onClick={() => handleSocialSignIn("github")}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-slate-900 bg-slate-900 px-4 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {oauthProvider === "github" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <svg
                  className="size-4 shrink-0 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                </svg>
              )}
              <span>Continue with GitHub</span>
            </button>
          </div>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-400 uppercase">
              or sign up with email
            </span>
            <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
          </div>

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
                      disabled={isSubmitting}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Upload className="size-3.5" aria-hidden="true" />
                      <span>{imageFile ? "Change Photo" : "Upload Photo"}</span>
                    </button>

                    {imageFile && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={removeImage}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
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
                  disabled={isSubmitting}
                  value={formData.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder="e.g. Md. Rakibul Hasan"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                  disabled={isSubmitting}
                  value={formData.studentId}
                  onChange={(e) => updateField("studentId", e.target.value)}
                  placeholder="e.g. 654321"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                  disabled={isSubmitting}
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="student@cpi.edu.bd"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                  disabled={isSubmitting}
                  value={formData.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="e.g. 017XXXXXXXX"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                  disabled={isSubmitting}
                  value={formData.department}
                  onChange={(e) => updateField("department", e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                  disabled={isSubmitting}
                  value={formData.semester}
                  onChange={(e) => updateField("semester", e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                    disabled={isSubmitting}
                    value={formData.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="h-10 w-full rounded-lg border border-slate-200 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
                    disabled={isSubmitting}
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      updateField("confirmPassword", e.target.value)
                    }
                    placeholder="Re-enter password"
                    className="h-10 w-full rounded-lg border border-slate-200 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-50"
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
              disabled={isSubmitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isSubmitting ? "Creating Account..." : "Create Account"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
