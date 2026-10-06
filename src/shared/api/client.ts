const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ErrorPayload = {
  message?: unknown;
};

function formatErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const message = (payload as ErrorPayload).message;
  if (typeof message === "string" && message.trim()) {
    return message;
  }

  if (message && typeof message === "object") {
    const details = Object.values(message as Record<string, unknown>)
      .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
      .join(" ");
    if (details) {
      return details;
    }
  }

  return fallback;
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  
  const headers = new Headers(init?.headers);
  try {
    const sessionStr = localStorage.getItem("connecta-session");
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      if (session.accessToken) {
        headers.set("Authorization", `Bearer ${session.accessToken}`);
      }
    }
  } catch {
    // ignore parse errors
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  } finally {
    window.clearTimeout(timeout);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(formatErrorMessage(payload, "Request failed."), response.status);
  }

  return payload as T;
}

export function resolveApiUrl(path?: string | null) {
  if (!path) {
    return undefined;
  }
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return `${API_BASE_URL}${path}`;
}
