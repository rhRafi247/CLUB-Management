export const DEFAULT_SITE_SETTINGS = {
  clubName: "CPI ICT Hub",
  logoSrc: "/images/logo-light.png",
  logoAlt: "CPI ICT Hub",
  tagline: "Learn. Build. Connect. Innovate.",
  department: "Department of Computer Science & Technology",
  contactEmail: "",
  labLocation: "CPI Polytechnic • CST Lab",
  openLabHours: "Sun – Thu • 10:00 AM – 4:30 PM",
  heroBadge: "CPI Polytechnic • Dept. of CST",
  heroTitle: "Learn. Build.",
  heroHighlight: "Connect. Innovate.",
  heroDescription:
    "The official ICT Club & Student Learning Hub of CPI Polytechnic. Master practical software engineering, hardware prototyping, and competitive programming alongside peers and industry mentors.",
  heroImageSrc: "/images/hero-banner.jpg",
  heroImageAlt:
    "CPI ICT Hub students collaborating on software and robotics projects",
  ctaTitle: "Ready to build your tech future at CPI?",
  ctaDescription:
    "Join 450+ polytechnic students learning modern development, competing in hackathons, and shipping real projects.",
  ctaButtonLabel: "Become a Member",
  footerCopyright: "© 2025 CPI ICT Hub. All rights reserved.",
  allowRegistrations: true,
  allowCourseApplications: true,
  showAnnouncement: false,
  announcementText: "",
  updatedAt: "",
  updatedBy: "",
};

const DATA_IMAGE_PATTERN =
  /^data:image\/(png|jpe?g|webp);base64,[a-z0-9+/=\s]+$/i;
const HTTP_IMAGE_PATTERN = /^https?:\/\/\S+$/i;
const LOCAL_IMAGE_PATTERN = /^\/[a-zA-Z0-9._\-/]+$/;
const MAX_IMAGE_LENGTH = 2 * 1024 * 1024;

function cleanText(value, maxLength, fallback = "") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : fallback;
}

export function validateImageValue(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    LOCAL_IMAGE_PATTERN.test(trimmed) ||
    HTTP_IMAGE_PATTERN.test(trimmed) ||
    (trimmed.length <= MAX_IMAGE_LENGTH && DATA_IMAGE_PATTERN.test(trimmed))
  ) {
    return trimmed;
  }
  return null;
}

export function sanitizeSiteSettings(input = {}) {
  const sanitized = {
    clubName: cleanText(input.clubName, 80, DEFAULT_SITE_SETTINGS.clubName),
    logoAlt: cleanText(input.logoAlt, 100, DEFAULT_SITE_SETTINGS.logoAlt),
    tagline: cleanText(input.tagline, 120, DEFAULT_SITE_SETTINGS.tagline),
    department: cleanText(
      input.department,
      120,
      DEFAULT_SITE_SETTINGS.department
    ),
    contactEmail:
      typeof input.contactEmail === "string"
        ? input.contactEmail.trim().slice(0, 120)
        : DEFAULT_SITE_SETTINGS.contactEmail,
    labLocation: cleanText(
      input.labLocation,
      120,
      DEFAULT_SITE_SETTINGS.labLocation
    ),
    openLabHours: cleanText(
      input.openLabHours,
      120,
      DEFAULT_SITE_SETTINGS.openLabHours
    ),
    heroBadge: cleanText(input.heroBadge, 80, DEFAULT_SITE_SETTINGS.heroBadge),
    heroTitle: cleanText(input.heroTitle, 80, DEFAULT_SITE_SETTINGS.heroTitle),
    heroHighlight: cleanText(
      input.heroHighlight,
      80,
      DEFAULT_SITE_SETTINGS.heroHighlight
    ),
    heroDescription: cleanText(
      input.heroDescription,
      400,
      DEFAULT_SITE_SETTINGS.heroDescription
    ),
    heroImageAlt: cleanText(
      input.heroImageAlt,
      160,
      DEFAULT_SITE_SETTINGS.heroImageAlt
    ),
    ctaTitle: cleanText(input.ctaTitle, 120, DEFAULT_SITE_SETTINGS.ctaTitle),
    ctaDescription: cleanText(
      input.ctaDescription,
      300,
      DEFAULT_SITE_SETTINGS.ctaDescription
    ),
    ctaButtonLabel: cleanText(
      input.ctaButtonLabel,
      60,
      DEFAULT_SITE_SETTINGS.ctaButtonLabel
    ),
    footerCopyright: cleanText(
      input.footerCopyright,
      120,
      DEFAULT_SITE_SETTINGS.footerCopyright
    ),
    allowRegistrations:
      typeof input.allowRegistrations === "boolean"
        ? input.allowRegistrations
        : DEFAULT_SITE_SETTINGS.allowRegistrations,
    allowCourseApplications:
      typeof input.allowCourseApplications === "boolean"
        ? input.allowCourseApplications
        : DEFAULT_SITE_SETTINGS.allowCourseApplications,
    showAnnouncement:
      typeof input.showAnnouncement === "boolean"
        ? input.showAnnouncement
        : DEFAULT_SITE_SETTINGS.showAnnouncement,
    announcementText:
      typeof input.announcementText === "string"
        ? input.announcementText.trim().slice(0, 220)
        : DEFAULT_SITE_SETTINGS.announcementText,
  };

  const validImage = validateImageValue(input.heroImageSrc);
  sanitized.heroImageSrc =
    validImage === null
      ? DEFAULT_SITE_SETTINGS.heroImageSrc
      : validImage || DEFAULT_SITE_SETTINGS.heroImageSrc;

  const validLogo = validateImageValue(input.logoSrc);
  sanitized.logoSrc =
    validLogo === null
      ? DEFAULT_SITE_SETTINGS.logoSrc
      : validLogo || DEFAULT_SITE_SETTINGS.logoSrc;

  return sanitized;
}
