/** Runtime configuration. Only NEXT_PUBLIC_* values reach the browser. */
const publicApiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const env = {
  apiUrl: publicApiUrl,
  /** Server-to-server URL for the API (can be a private network address). */
  serverApiUrl: process.env.API_URL ?? publicApiUrl,
  apiTimeoutMs: 8000,
} as const;
