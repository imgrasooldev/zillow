/** Session cookies and the current-user lookup (the web's Data Access Layer for auth). */
import { cookies } from "next/headers";

import {
  ACCESS_COOKIE,
  OTP_COOKIE,
  REFRESH_COOKIE,
  accessCookie,
  refreshCookie,
} from "../cookies";
import type { AuthUser, TokenResponse } from "../types";
import { authApi } from "./backend";

/**
 * Call only from Server Actions or Route Handlers (cookies can be written there).
 * `remember=false` makes the refresh cookie end when the browser closes.
 */
export async function startSession(
  tokens: TokenResponse,
  remember = true,
): Promise<void> {
  const jar = await cookies();
  jar.set(accessCookie(tokens.access_token, tokens.expires_in));
  const refresh = refreshCookie(tokens.refresh_token);
  jar.set(remember ? refresh : { ...refresh, maxAge: undefined });
  jar.delete(OTP_COOKIE);
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (refresh) await authApi.logout(refresh);
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

/**
 * The signed-in user, or null. Reads cookies, so callers must sit inside <Suspense>.
 * The proxy refreshes an expired access token before the page renders.
 */
export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_COOKIE)?.value;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const result = await authApi.me(token);
  return result.ok ? result.data : null;
}

export interface PendingOtp {
  phone: string;
  next: string;
  remember: boolean;
  devCode: string | null;
}

/** The phone waiting for a code is kept in a short-lived httpOnly cookie, not in the URL. */
export async function setPendingOtp(pending: PendingOtp): Promise<void> {
  (await cookies()).set({
    name: OTP_COOKIE,
    value: Buffer.from(JSON.stringify(pending)).toString("base64url"),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
}

export async function getPendingOtp(): Promise<PendingOtp | null> {
  const raw = (await cookies()).get(OTP_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString()) as PendingOtp;
  } catch {
    return null;
  }
}
