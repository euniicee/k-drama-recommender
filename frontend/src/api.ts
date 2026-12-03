export const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function authHeaders(): Record<string, string>  {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}