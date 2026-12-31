import { createAuthClient } from "better-auth/react";

const authBaseUrl = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "")
  .trim()
  .replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL: authBaseUrl || undefined,
});

export const { signIn, signUp, signOut, useSession } = authClient;
