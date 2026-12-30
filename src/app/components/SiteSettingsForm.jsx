"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  CheckCircle2,
  Database,
  ExternalLink,
  Globe,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { resizeImageToDataUrl } from "@/lib/image-utils";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-settings-defaults";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 8 * 1024 * 1024;

function formatTimestamp(value) {
  if (!value) return "Never (using defaults)";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SiteSettingsForm({ initialSettings }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  const [formData, setFormData] = useState(() => ({
    ...DEFAULT_SITE_SETTINGS,
    ...(initialSettings ?? {}),
  }));
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isProcessingLogo, setIsProcessingLogo] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMsg) setErrorMsg("");
    if (successMsg) setSuccessMsg("");
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg("Image must be smaller than 8 MB.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setIsProcessingImage(true);

    try {
      const dataUrl = await resizeImageToDataUrl(file, 1200);
      setFormData((prev) => ({ ...prev, heroImageSrc: dataUrl }));
    } catch {
      setErrorMsg("Could not process the selected hero image.");
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleUseDefaultImage = () => {
    updateField("heroImageSrc", DEFAULT_SITE_SETTINGS.heroImageSrc);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleLogoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose a valid logo image (PNG, JPG, or WEBP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg("Logo image must be smaller than 8 MB.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setIsProcessingLogo(true);

    try {
      // Preserve PNG/WEBP transparency for logos on light headers.
      const outputType =
        file.type === "image/jpeg" ? "image/jpeg" : "image/png";
      const dataUrl = await resizeImageToDataUrl(file, 480, 0.9, outputType);
      setFormData((prev) => ({ ...prev, logoSrc: dataUrl }));
    } catch {
      setErrorMsg("Could not process the selected logo image.");
    } finally {
      setIsProcessingLogo(false);
    }
  };

  const handleUseDefaultLogo = () => {
    updateField("logoSrc", DEFAULT_SITE_SETTINGS.logoSrc);
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (isSaving || isResetting || isProcessingImage || isProcessingLogo) return;

    if (!formData.clubName.trim() || !formData.heroTitle.trim()) {
      setErrorMsg("Club Name and Hero Headline are required.");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(result?.message || "Failed to save site settings.");
      }

      if (result?.settings) {
        setFormData(result.settings);
        window.dispatchEvent(
          new CustomEvent("site-settings-updated", { detail: result.settings })
        );
      }
      setSuccessMsg("Site settings updated and published.");
      router.refresh();
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save site settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (isSaving || isResetting || isProcessingImage || isProcessingLogo) return;

    setIsResetting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(result?.message || "Failed to reset site settings.");
      }

      if (result?.settings) {
        setFormData(result.settings);
        window.dispatchEvent(
          new CustomEvent("site-settings-updated", { detail: result.settings })
        );
      }
      setSuccessMsg("Site settings restored to defaults.");
      router.refresh();
    } catch (err) {
      setErrorMsg(err?.message || "Failed to reset site settings.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-6xl space-y-6">
      {/* Top Action Header */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Settings className="size-3.5" aria-hidden="true" />
              <span>Admin Console • Site Settings</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Site Settings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Configure your home hero banner, club information, CTA section,
              and registration controls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
            >
              <span>View Live Site</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              disabled={
                isSaving || isResetting || isProcessingImage || isProcessingLogo
              }
              onClick={handleResetDefaults}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResetting ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="size-3.5" aria-hidden="true" />
              )}
              <span>{isResetting ? "Resetting..." : "Reset Defaults"}</span>
            </button>

            <button
              type="submit"
              disabled={
                isSaving || isResetting || isProcessingImage || isProcessingLogo
              }
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              <span>{isSaving ? "Saving..." : "Save Settings"}</span>
            </button>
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
        {/* Main Settings Columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* Home Hero Banner */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                Home Hero Banner
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Changes appear immediately on the public landing page hero section.
            </p>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <label
                  htmlFor="hero-image-file"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Hero Right-Side Banner Image
                </label>
                <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-400 sm:w-44">
                    {formData.heroImageSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={formData.heroImageSrc}
                        alt={formData.heroImageAlt || "Hero banner preview"}
                        className="size-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="size-6" aria-hidden="true" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={fileInputRef}
                        id="hero-image-file"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageChange}
                        disabled={isProcessingImage}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isProcessingImage}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60"
                      >
                        {isProcessingImage ? (
                          <Loader2
                            className="size-3.5 animate-spin text-blue-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Upload className="size-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isProcessingImage
                            ? "Processing..."
                            : "Upload New Banner"}
                        </span>
                      </button>

                      {formData.heroImageSrc !==
                        DEFAULT_SITE_SETTINGS.heroImageSrc && (
                        <button
                          type="button"
                          onClick={handleUseDefaultImage}
                          className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                        >
                          <RotateCcw className="size-3.5" aria-hidden="true" />
                          <span>Use Default</span>
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Upload a PNG, JPG, or WEBP image (recommended 4:3 ratio,
                      max 8 MB).
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="heroBadge"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Hero Eyebrow Badge
                  </label>
                  <input
                    id="heroBadge"
                    value={formData.heroBadge}
                    onChange={(e) => updateField("heroBadge", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="heroTitle"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Headline Line 1 *
                  </label>
                  <input
                    id="heroTitle"
                    required
                    value={formData.heroTitle}
                    onChange={(e) => updateField("heroTitle", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="heroHighlight"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Headline Highlight (Blue)
                  </label>
                  <input
                    id="heroHighlight"
                    value={formData.heroHighlight}
                    onChange={(e) =>
                      updateField("heroHighlight", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="heroDescription"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Hero Description
                  </label>
                  <textarea
                    id="heroDescription"
                    rows={3}
                    value={formData.heroDescription}
                    onChange={(e) =>
                      updateField("heroDescription", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="heroImageAlt"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Hero Image Alt Text
                  </label>
                  <input
                    id="heroImageAlt"
                    value={formData.heroImageAlt}
                    onChange={(e) =>
                      updateField("heroImageAlt", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Club Identity & Contact */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                Club Identity &amp; Lab Information
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Organization details and brand logo used across the navbar,
              dashboard sidebar, and footer.
            </p>

            {/* Brand Logo Upload */}
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <label
                htmlFor="brand-logo-file"
                className="block text-xs font-semibold text-slate-700"
              >
                Brand Logo
              </label>
              <div className="mt-2.5 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white px-3">
                  {formData.logoSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={formData.logoSrc}
                      alt={formData.logoAlt || "Brand logo preview"}
                      className="max-h-11 w-auto object-contain"
                    />
                  ) : (
                    <ImagePlus
                      className="size-5 text-slate-400"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={logoInputRef}
                      id="brand-logo-file"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoChange}
                      disabled={isProcessingLogo}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={isProcessingLogo}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                      {isProcessingLogo ? (
                        <Loader2
                          className="size-3.5 animate-spin text-blue-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <Upload className="size-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isProcessingLogo ? "Processing..." : "Upload Logo"}
                      </span>
                    </button>

                    {formData.logoSrc !== DEFAULT_SITE_SETTINGS.logoSrc && (
                      <button
                        type="button"
                        onClick={handleUseDefaultLogo}
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                      >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        <span>Use Default</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    PNG with transparent background works best (max 8 MB).
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="clubName"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Club Name *
                </label>
                <input
                  id="clubName"
                  required
                  value={formData.clubName}
                  onChange={(e) => updateField("clubName", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="logoAlt"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Logo Alt Text
                </label>
                <input
                  id="logoAlt"
                  value={formData.logoAlt}
                  onChange={(e) => updateField("logoAlt", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="tagline"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Tagline
                </label>
                <input
                  id="tagline"
                  value={formData.tagline}
                  onChange={(e) => updateField("tagline", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="department"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Department Name
                </label>
                <input
                  id="department"
                  value={formData.department}
                  onChange={(e) => updateField("department", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="contactEmail"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Official Contact Email
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  placeholder="ictclub@cpi.edu.bd"
                  value={formData.contactEmail}
                  onChange={(e) => updateField("contactEmail", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="labLocation"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Lab Location
                </label>
                <input
                  id="labLocation"
                  value={formData.labLocation}
                  onChange={(e) => updateField("labLocation", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="openLabHours"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Open Lab Hours
                </label>
                <input
                  id="openLabHours"
                  value={formData.openLabHours}
                  onChange={(e) => updateField("openLabHours", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* CTA & Footer */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Globe className="size-4 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                CTA Banner &amp; Footer Copy
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="ctaTitle"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  CTA Heading
                </label>
                <input
                  id="ctaTitle"
                  value={formData.ctaTitle}
                  onChange={(e) => updateField("ctaTitle", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ctaDescription"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  CTA Description
                </label>
                <textarea
                  id="ctaDescription"
                  rows={2}
                  value={formData.ctaDescription}
                  onChange={(e) =>
                    updateField("ctaDescription", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="ctaButtonLabel"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  CTA Button Label
                </label>
                <input
                  id="ctaButtonLabel"
                  value={formData.ctaButtonLabel}
                  onChange={(e) =>
                    updateField("ctaButtonLabel", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="footerCopyright"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Footer Copyright Text
                </label>
                <input
                  id="footerCopyright"
                  value={formData.footerCopyright}
                  onChange={(e) =>
                    updateField("footerCopyright", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Rail: Feature Toggles & Persistence Info */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                Access &amp; Banner Controls
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage club intake flags and announcement visibility.
            </p>

            <div className="mt-5 space-y-4">
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Member Registrations
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Allow new students to sign up on `/sign-up`.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(formData.allowRegistrations)}
                  onChange={(e) =>
                    updateField("allowRegistrations", e.target.checked)
                  }
                  className="mt-0.5 size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Course Applications
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Accept incoming student cohort applications.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(formData.allowCourseApplications)}
                  onChange={(e) =>
                    updateField("allowCourseApplications", e.target.checked)
                  }
                  className="mt-0.5 size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Site Announcement Banner
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Show an announcement banner at the top of the home page.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(formData.showAnnouncement)}
                  onChange={(e) =>
                    updateField("showAnnouncement", e.target.checked)
                  }
                  className="mt-0.5 size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </label>

              {formData.showAnnouncement && (
                <div>
                  <label
                    htmlFor="announcementText"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Announcement Message
                  </label>
                  <textarea
                    id="announcementText"
                    rows={3}
                    value={formData.announcementText}
                    onChange={(e) =>
                      updateField("announcementText", e.target.value)
                    }
                    placeholder="e.g. Spring 2026 Cohort applications close on Friday!"
                    className={inputClass}
                  />
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-blue-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                Configuration Status
              </h2>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <dt className="font-medium text-slate-500">Database</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  ict-management (siteSettings)
                </dd>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <dt className="font-medium text-slate-500">Last Updated</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {formatTimestamp(formData.updatedAt)}
                </dd>
              </div>

              {formData.updatedBy && (
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <dt className="font-medium text-slate-500">Updated By</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {formData.updatedBy}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none";
