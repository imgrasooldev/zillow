/**
 * Server-only calls to the Basera auth API. Tokens never reach browser JavaScript:
 * they live in httpOnly cookies set by Server Actions and the proxy.
 */
import { headers } from "next/headers";

import { env } from "@/config/env";
import type { Problem } from "@/lib/api-client";

import type { AuthUser, TokenResponse } from "../types";

export type BackendResult<T> =
  { ok: true; data: T } | { ok: false; problem: Problem };

const FALLBACK: Problem = {
  type: "about:blank",
  title: "Service unavailable",
  status: 503,
  detail: "We could not reach Basera. Please try again in a moment.",
};

/** Forward the visitor's IP and browser so the API can rate-limit per person, not per server. */
async function clientHeaders(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const out: Record<string, string> = {};
    const forwarded = h.get("x-forwarded-for") ?? h.get("x-real-ip");
    if (forwarded) out["X-Forwarded-For"] = forwarded;
    const agent = h.get("user-agent");
    if (agent) out["User-Agent"] = agent;
    return out;
  } catch {
    return {};
  }
}

/** Call any Basera API path (under /api/v1) from the server, optionally as the signed-in user. */
export async function callApi<T>(
  path: string,
  init: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    accessToken?: string;
    forward?: boolean;
  } = {},
): Promise<BackendResult<T>> {
  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(init.forward === false ? {} : await clientHeaders()),
  };
  if (init.body !== undefined)
    requestHeaders["Content-Type"] = "application/json";
  if (init.accessToken)
    requestHeaders.Authorization = `Bearer ${init.accessToken}`;
  try {
    const response = await fetch(new URL(`/api/v1${path}`, env.serverApiUrl), {
      method: init.method ?? "POST",
      headers: requestHeaders,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(env.apiTimeoutMs),
    });
    if (response.status === 204) return { ok: true, data: undefined as T };
    const json: unknown = await response.json().catch(() => null);
    if (!response.ok)
      return { ok: false, problem: (json as Problem | null) ?? FALLBACK };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, problem: FALLBACK };
  }
}

/** Send a multipart form (photo uploads) to the API as the signed-in user. */
export async function callApiForm<T>(
  path: string,
  form: FormData,
  accessToken?: string,
): Promise<BackendResult<T>> {
  try {
    const response = await fetch(new URL(`/api/v1${path}`, env.serverApiUrl), {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(120_000),
    });
    const json: unknown = await response.json().catch(() => null);
    if (!response.ok)
      return { ok: false, problem: (json as Problem | null) ?? FALLBACK };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, problem: FALLBACK };
  }
}

export function callAuth<T>(
  path: string,
  init: Parameters<typeof callApi>[1] = {},
): Promise<BackendResult<T>> {
  return callApi<T>(`/auth${path}`, init);
}

export const authApi = {
  login: (email: string, password: string) =>
    callAuth<TokenResponse>("/login", { body: { email, password } }),
  register: (body: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
    role: string;
  }) => callAuth<TokenResponse>("/register", { body }),
  requestOtp: (phone: string) =>
    callAuth<{ sent: boolean; expires_in: number; dev_code: string | null }>(
      "/otp/request",
      {
        body: { phone },
      },
    ),
  verifyOtp: (phone: string, code: string, fullName?: string) =>
    callAuth<TokenResponse>("/otp/verify", {
      body: { phone, code, ...(fullName ? { full_name: fullName } : {}) },
    }),
  refresh: (refreshToken: string) =>
    callAuth<TokenResponse>("/refresh", {
      body: { refresh_token: refreshToken },
      forward: false,
    }),
  logout: (refreshToken: string) =>
    callAuth<void>("/logout", { body: { refresh_token: refreshToken } }),
  me: (accessToken: string) =>
    callAuth<AuthUser>("/me", { method: "GET", accessToken }),
};
