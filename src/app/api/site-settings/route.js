import { headers } from "next/headers";
import { auth, db } from "@/lib/auth";
import { normalizeRole } from "@/lib/dashboard-auth";
import {
  DEFAULT_SITE_SETTINGS,
  getSiteSettings,
  sanitizeSiteSettings,
  validateImageValue,
} from "@/lib/site-settings";

export async function GET() {
  const settings = await getSiteSettings();
  return Response.json({ settings });
}

export async function PUT(request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return Response.json({ message: "Not authenticated" }, { status: 401 });
  }

  if (normalizeRole(session.user.role) !== "admin") {
    return Response.json(
      { message: "Only admins can update site settings." },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request body" }, { status: 400 });
  }

  if (body?.heroImageSrc !== undefined) {
    const validImage = validateImageValue(body.heroImageSrc);
    if (validImage === null) {
      return Response.json(
        { message: "Invalid hero banner image format or size." },
        { status: 400 }
      );
    }
  }

  if (body?.logoSrc !== undefined) {
    const validLogo = validateImageValue(body.logoSrc);
    if (validLogo === null) {
      return Response.json(
        { message: "Invalid logo image format or size." },
        { status: 400 }
      );
    }
  }

  const nextFields = body?.reset
    ? sanitizeSiteSettings(DEFAULT_SITE_SETTINGS)
    : sanitizeSiteSettings(body ?? {});

  const now = new Date();
  const updatedBy = session.user.name || session.user.email || "Admin";

  await db.collection("siteSettings").updateOne(
    { _id: "default" },
    {
      $set: {
        ...nextFields,
        updatedAt: now,
        updatedBy,
      },
    },
    { upsert: true }
  );

  const settings = await getSiteSettings();
  return Response.json({ settings });
}
