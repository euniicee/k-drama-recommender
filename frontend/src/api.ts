export const API_URL = "http://127.0.0.1:8000";

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}