const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("aistaff_token");
}

export function setToken(token: string): void {
  localStorage.setItem("aistaff_token", token);
}

export function clearToken(): void {
  localStorage.removeItem("aistaff_token");
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const token = getToken();
  const headers: HeadersInit = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers ?? {}),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  return res.json();
}

export async function apiPublicChat(
  businessId: string,
  body: {
    content: string;
    sessionId?: string;
    visitorName?: string;
    visitorPhone?: string;
    visitorEmail?: string;
  }
) {
  return api<{
    reply: string;
    sessionId: string;
    leadCreated?: boolean;
    leadId?: string;
  }>(`/api/chat/${businessId}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
