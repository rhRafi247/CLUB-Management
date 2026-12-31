import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri = process.env.DB_URL || process.env.BD_URL;
const client =
  globalThis.__ictAuthMongoClient ||
  (globalThis.__ictAuthMongoClient = new MongoClient(mongoUri, {
    maxPoolSize: 10,
  }));
export const db = client.db("ict-management");

const authBaseUrl = (
  process.env.BETTER_AUTH_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "")
)
  .trim()
  .replace(/\/+$/, "");

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "",
      "http://localhost:3000",
    ]
      .map((url) => String(url || "").trim().replace(/\/+$/, ""))
      .filter(Boolean)
  )
);

export const auth = betterAuth({
  ...(authBaseUrl ? { baseURL: authBaseUrl } : {}),
  trustedOrigins,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret:
        process.env.GOOGLE_CLIENT_SECRET ||
        process.env.Google_CLIENT_SECRIT ||
        "",
      enabled: Boolean(
        process.env.GOOGLE_CLIENT_ID &&
          (process.env.GOOGLE_CLIENT_SECRET || process.env.Google_CLIENT_SECRIT)
      ),
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: false,
      },
      studentId: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      department: {
        type: "string",
        required: false,
        input: true,
      },
      semester: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  plugins: [nextCookies()],
});
