import { env } from "@/config/env";

/** RFC 9457 Problem Details, as returned by the Basera API. */
export interface Problem {
  type: string;
  title: string;
  status: number;
  detail: string;
  request_id?: string | null;
}

export class ApiError extends Error {
  constructor(public readonly problem: Problem) {
    super(problem.detail);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | undefined | null>;

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`/api/v1${path}`, env.apiUrl);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/** GET a JSON resource with a timeout. Errors become ApiError with Problem Details. */
export async function apiGet<T>(
  path: string,
  query?: Query,
  init?: RequestInit & { revalidate?: number },
): Promise<T> {
  const response = await fetch(buildUrl(path, query), {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    signal: AbortSignal.timeout(env.apiTimeoutMs),
    next: { revalidate: init?.revalidate ?? 60 },
  });
  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as Problem | null;
    throw new ApiError(
      problem ?? {
        type: "about:blank",
        title: response.statusText,
        status: response.status,
        detail: response.statusText,
      },
    );
  }
  return (await response.json()) as T;
}
