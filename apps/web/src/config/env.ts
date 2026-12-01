/** Runtime configuration. Only NEXT_PUBLIC_* values reach the browser. */
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  apiTimeoutMs: 8000,
} as const;
