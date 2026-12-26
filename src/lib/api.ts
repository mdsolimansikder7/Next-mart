export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getApiUrl(path: string) {
  const rawOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  const route = path.startsWith("/") ? path : `/${path}`;
  if (!rawOrigin) return route;
  const origin = route.startsWith("/api/") && rawOrigin.endsWith("/api")
    ? rawOrigin.slice(0, -4)
    : rawOrigin;
  return `${origin}${route}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");
  if (typeof window !== "undefined" && !headers.has("Authorization")) {
    try {
      const token = window.localStorage.getItem("nextmart_auth_token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    } catch {
      // Ignore storage access errors
    }
  }

  const response = await fetch(getApiUrl(path), {
    ...options,
    headers,
    credentials: "include",
  });

  const contentType = response.headers.get("content-type") || "";
  const body: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && "message" in body &&
      typeof body.message === "string"
        ? body.message
        : typeof body === "string" && body
          ? body
          : `The request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return body as T;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readItems(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) {
    return value.filter(isRecord);
  }
  if (!isRecord(value)) {
    throw new ApiError("The server returned an unexpected list response.", 502);
  }
  if (Array.isArray(value.items)) {
    return value.items.filter(isRecord);
  }
  if (Array.isArray(value.data)) {
    return value.data.filter(isRecord);
  }
  if (isRecord(value.data)) {
    for (const key of ["items", "sales", "orders", "records", "monthlyBreakdown"]) {
      if (Array.isArray(value.data[key])) {
        return (value.data[key] as unknown[]).filter(isRecord);
      }
    }
    return [value.data];
  }
  throw new ApiError("The server returned an unexpected list response.", 502);
}

export function formatApiError(error: unknown) {
  if (error instanceof ApiError && error.status === 404) {
    return "This section is not available from the API yet. Configure the matching backend endpoint to continue.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
