function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.NODE_ENV === "development") return "http://localhost:8000";
  throw new Error("NEXT_PUBLIC_API_URL must be configured for this deployment.");
}

async function getAccessToken() {
  if (typeof window === "undefined") return null;

  const authBase = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL || window.location.origin).replace(/\/$/, "");
  const response = await fetch(`${authBase}/api/auth/token`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(`Could not obtain an authentication token (${response.status}).`);
  }
  const result = await response.json();
  return typeof result.token === "string" ? result.token : null;
}

export async function apiFetch(path, options = {}) {
  const { authenticated, headers: customHeaders, ...requestOptions } = options;
  const method = (requestOptions.method || "GET").toUpperCase();
  const needsAuth = authenticated ?? !["GET", "HEAD", "OPTIONS"].includes(method);
  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== "undefined" && requestOptions.body instanceof FormData;

  if (!isFormData && requestOptions.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (needsAuth) {
    const token = await getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    credentials: "include",
    ...requestOptions,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  let result = null;
  if (response.status !== 204) {
    result = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
  }

  if (!response.ok) {
    const message = result && typeof result === "object" ? result.message : result;
    throw new Error(message || `Request failed (${response.status})`);
  }
  return result;
}
