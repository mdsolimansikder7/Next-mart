"use client";

import { useEffect, useState } from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
};

export type AuthSession = {
  user: AuthUser;
};

type AuthResult<T = unknown> = {
  data?: T;
  error?: { message: string } | null;
};

const AUTH_EVENT = "nextmart-auth-change";
export const AUTH_TOKEN_STORAGE_KEY = "nextmart_auth_token";
let cachedSession: AuthSession | null | undefined = undefined;

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const url = new URL(window.location.href);
    const urlToken = url.searchParams.get("token");
    if (urlToken && urlToken.split(".").length === 3) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, urlToken);
      url.searchParams.delete("token");
      url.searchParams.delete("provider");
      window.history.replaceState({}, "", url.pathname + (url.search ? url.search : "") + url.hash);
      return urlToken;
    }
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function buildAuthHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json", ...extra };
  const token = getStoredAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function getAuthBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
  return `${apiOrigin}/api/auth`;
}

function getApiBaseUrl() {
  return getAuthBaseUrl().replace(/\/auth$/, "");
}

function normalizeUser(raw: unknown): AuthUser | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const id = String(record._id ?? record.id ?? "");
  const email = typeof record.email === "string" ? record.email : "";
  if (!email) return null;
  const name = typeof record.name === "string" && record.name.trim()
    ? record.name.trim()
    : email.split("@")[0] || "Nextmart User";
  const image = typeof record.avatar === "string"
    ? record.avatar
    : typeof record.image === "string"
      ? record.image
      : null;
  const role = typeof record.role === "string" ? record.role : "buyer";
  return { id, name, email, image, role };
}

function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }
  return response.text().catch(() => null);
}

function extractErrorMessage(body: unknown, fallback: string) {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
    if (Array.isArray(record.errors) && record.errors.length > 0) {
      const first = record.errors[0];
      if (first && typeof first === "object" && "message" in first && typeof (first as { message?: unknown }).message === "string") {
        return (first as { message: string }).message;
      }
    }
  }
  return fallback;
}

function useSession() {
  const [data, setData] = useState<AuthSession | null>(cachedSession ?? null);
  const [isPending, setIsPending] = useState(cachedSession === undefined);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await fetch(`${getAuthBaseUrl()}/me`, {
          method: "GET",
          credentials: "include",
          headers: buildAuthHeaders(),
        });
        if (!response.ok) {
          if (response.status === 401) {
            setStoredAuthToken(null);
          }
          cachedSession = null;
          if (active) setData(null);
          return;
        }
        const body = await parseResponse(response);
        const rawUser =
          body && typeof body === "object" && "data" in body
            ? (body as { data?: unknown }).data
            : body;
        const user = normalizeUser(rawUser);
        cachedSession = user ? { user } : null;
        if (active) setData(cachedSession);
      } catch {
        if (active && cachedSession === undefined) setData(null);
      } finally {
        if (active) setIsPending(false);
      }
    }

    void loadSession();
    const onChange = () => {
      if (cachedSession !== undefined) {
        setData(cachedSession);
        setIsPending(false);
      }
      void loadSession();
    };
    window.addEventListener(AUTH_EVENT, onChange);
    return () => {
      active = false;
      window.removeEventListener(AUTH_EVENT, onChange);
    };
  }, []);

  return { data, isPending };
}

export const authClient = {
  useSession,

  signIn: {
    async email(payload: { email: string; password: string }): Promise<AuthResult<AuthSession>> {
      const response = await fetch(`${getAuthBaseUrl()}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const body = await parseResponse(response);
      if (!response.ok) {
        return { error: { message: extractErrorMessage(body, "Invalid email or password.") } };
      }
      const payloadData = (body as { data?: { token?: unknown; user?: unknown } })?.data;
      if (typeof payloadData?.token === "string" && payloadData.token) {
        setStoredAuthToken(payloadData.token);
      }
      const user = normalizeUser(payloadData?.user);
      cachedSession = user ? { user } : null;
      notifyAuthChange();
      return { data: cachedSession ?? undefined, error: null };
    },

    async social(payload: { provider: "google"; callbackURL?: string }): Promise<AuthResult> {
      const redirect = payload.callbackURL || "/dashboard";
      const target = `${getAuthBaseUrl()}/${payload.provider}?redirect=${encodeURIComponent(redirect)}`;
      if (typeof window !== "undefined") {
        window.location.assign(target);
      }
      return { error: null };
    },
  },

  signUp: {
    async email(payload: {
      name: string;
      email: string;
      password: string;
      image?: string;
      role?: "buyer" | "seller";
    }): Promise<AuthResult<AuthSession>> {
      const response = await fetch(`${getAuthBaseUrl()}/register`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const body = await parseResponse(response);
      if (!response.ok) {
        return { error: { message: extractErrorMessage(body, "Could not create your account.") } };
      }
      const payloadData = (body as { data?: { token?: unknown; user?: unknown } })?.data;
      if (typeof payloadData?.token === "string" && payloadData.token) {
        setStoredAuthToken(payloadData.token);
      }
      const user = normalizeUser(payloadData?.user);
      cachedSession = user ? { user } : null;
      notifyAuthChange();
      return { data: cachedSession ?? undefined, error: null };
    },
  },

  async signOut(): Promise<AuthResult> {
    const response = await fetch(`${getAuthBaseUrl()}/logout`, {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders(),
    });
    const body = await parseResponse(response);
    setStoredAuthToken(null);
    if (!response.ok) {
      return { error: { message: extractErrorMessage(body, "We couldn't log you out.") } };
    }
    cachedSession = null;
    notifyAuthChange();
    return { error: null };
  },

  async updateUser(payload: {
    name?: string;
    image?: string | null;
    phone?: string;
    bio?: string;
    website?: string;
  }): Promise<AuthResult> {
    const bodyPayload: Record<string, unknown> = {};
    if (typeof payload.name === "string") bodyPayload.name = payload.name;
    if (typeof payload.image === "string") bodyPayload.avatar = payload.image;
    else if (payload.image === null) bodyPayload.avatar = "";
    if (typeof payload.phone === "string") bodyPayload.phone = payload.phone;
    if (typeof payload.bio === "string") bodyPayload.bio = payload.bio;
    if (typeof payload.website === "string") bodyPayload.website = payload.website;
    const response = await fetch(`${getApiBaseUrl()}/users/profile`, {
      method: "PATCH",
      credentials: "include",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(bodyPayload),
    });
    const body = await parseResponse(response);
    if (!response.ok) {
      return { error: { message: extractErrorMessage(body, "We couldn't update your profile.") } };
    }
    cachedSession = null;
    notifyAuthChange();
    return { error: null };
  },
};
