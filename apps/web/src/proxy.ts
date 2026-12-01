import { NextResponse, type NextRequest } from "next/server";

import { env } from "@/config/env";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  accessCookie,
  refreshCookie,
} from "@/features/auth/cookies";
import type { TokenResponse } from "@/features/auth/types";
import { COUNTRY_COOKIE, asCountry } from "@/features/country/country";

const PROTECTED = ["/account", "/sell", "/my-properties", "/admin"];
const GUEST_ONLY = ["/login", "/register", "/verify", "/forgot"];

const matches = (path: string, list: string[]) =>
  list.some((p) => path === p || path.startsWith(`${p}/`));

async function refreshTokens(
  refreshToken: string,
): Promise<TokenResponse | null> {
  try {
    const response = await fetch(
      new URL("/api/v1/auth/refresh", env.serverApiUrl),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
        signal: AbortSignal.timeout(env.apiTimeoutMs),
      },
    );
    return response.ok ? ((await response.json()) as TokenResponse) : null;
  } catch {
    return null;
  }
}

/**
 * Runs before every page: renews an expired access token from the refresh cookie,
 * sends signed-out visitors away from private pages, and signed-in ones away from /login.
 * A `?country=` link switches the market (kept in a cookie for later visits).
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // Link prefetches must not switch the market; only a real visit to `?country=` does.
  const prefetch =
    request.headers.has("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch";
  const country = prefetch
    ? undefined
    : asCountry(request.nextUrl.searchParams.get("country"));
  if (country) request.cookies.set(COUNTRY_COOKIE, country);
  let access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  let renewed: TokenResponse | null = null;
  let refreshFailed = false;

  if (!access && refresh) {
    renewed = await refreshTokens(refresh);
    if (renewed) {
      access = renewed.access_token;
      // Let this request's render see the new token straight away.
      request.cookies.set(ACCESS_COOKIE, renewed.access_token);
      request.cookies.set(REFRESH_COOKIE, renewed.refresh_token);
    } else {
      refreshFailed = true;
      request.cookies.delete(REFRESH_COOKIE);
    }
  }

  let response: NextResponse;
  if (!access && matches(path, PROTECTED)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", path + request.nextUrl.search);
    response = NextResponse.redirect(login);
  } else if (access && matches(path, GUEST_ONLY)) {
    response = NextResponse.redirect(new URL("/account", request.url));
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }

  if (country) {
    response.cookies.set({
      name: COUNTRY_COOKIE,
      value: country,
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  if (renewed) {
    response.cookies.set(
      accessCookie(renewed.access_token, renewed.expires_in),
    );
    response.cookies.set(refreshCookie(renewed.refresh_token));
  } else if (refreshFailed) {
    response.cookies.delete(REFRESH_COOKIE);
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|webp|ico)$).*)",
  ],
};
