import { io } from "next/cache";
import { db } from "@/lib/auth";
import {
  DEFAULT_SITE_SETTINGS,
  sanitizeSiteSettings,
  validateImageValue,
} from "@/lib/site-settings-defaults";

export { DEFAULT_SITE_SETTINGS, sanitizeSiteSettings, validateImageValue };

function toIsoString(value) {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }
  if (typeof value === "string") return value;
  return "";
}

export async function getSiteSettings() {
  await io();
  try {
    const doc = await db
      .collection("siteSettings")
      .findOne({ _id: "default" });
    if (!doc) {
      return { ...DEFAULT_SITE_SETTINGS };
    }
    const { _id, updatedAt, updatedBy, ...rest } = doc;
    void _id;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...sanitizeSiteSettings(rest),
      updatedAt: toIsoString(updatedAt),
      updatedBy: typeof updatedBy === "string" ? updatedBy : "",
    };
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}
