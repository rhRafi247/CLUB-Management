import { createHmac, timingSafeEqual } from "node:crypto";

export const JWT_COOKIE_NAME = "ict_jwt_token";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET or BETTER_AUTH_SECRET is missing in environment variables."
    );
  }
  return secret;
}

function toBase64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function fromBase64Url(input) {
  const normalized = String(input || "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const padding =
    normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, "base64").toString("utf8");
}

export function signJwt(payload, expiresInSeconds = 900) {
  const secret = getJwtSecret();
  const now = Math.floor(Date.now() / 1000);

  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const claims = toBase64Url(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSeconds,
    })
  );

  const signingInput = `${header}.${claims}`;
  const signature = toBase64Url(
    createHmac("sha256", secret).update(signingInput).digest()
  );

  return `${signingInput}.${signature}`;
}

export function verifyJwt(token) {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const header = JSON.parse(fromBase64Url(encodedHeader));
    if (header?.alg !== "HS256" || header?.typ !== "JWT") {
      return null;
    }

    const secret = getJwtSecret();
    const expectedSignature = toBase64Url(
      createHmac("sha256", secret)
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest()
    );

    const actualBuf = Buffer.from(encodedSignature);
    const expectedBuf = Buffer.from(expectedSignature);
    if (
      actualBuf.length !== expectedBuf.length ||
      !timingSafeEqual(actualBuf, expectedBuf)
    ) {
      return null;
    }

    const payload = JSON.parse(fromBase64Url(encodedPayload));
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload?.exp === "number" && payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
