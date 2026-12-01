/** Session cookie names and options. No server-only imports, so the proxy can use it too. */
export const ACCESS_COOKIE = "basera_at";
export const REFRESH_COOKIE = "basera_rt";
export const OTP_COOKIE = "basera_otp";
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function accessCookie(token: string, expiresIn: number) {
  return {
    name: ACCESS_COOKIE,
    value: token,
    ...base,
    maxAge: Math.max(30, expiresIn - 30),
  };
}

export function refreshCookie(token: string) {
  return {
    name: REFRESH_COOKIE,
    value: token,
    ...base,
    maxAge: REFRESH_MAX_AGE,
  };
}
