export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(body.detail) ? body.detail.map((d) => d.msg).join(", ") : body.detail;
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return body;
}

export const api = {
  getProfile: (slug) => request(`/api/profiles/${slug}`),
  createProfile: (data) => request("/api/profiles", { method: "POST", body: JSON.stringify(data) }),
  updateProfile: (slug, data) => request(`/api/profiles/${slug}`, { method: "PUT", body: JSON.stringify(data) }),
  listCards: (slug) => request(`/api/profiles/${slug}/cards`),
  createCard: (slug, label) => request(`/api/profiles/${slug}/cards`, { method: "POST", body: JSON.stringify({ label }) }),
  deleteCard: (code) => request(`/api/cards/${code}`, { method: "DELETE" }),
  vcardUrl: (slug) => `${API_URL}/api/profiles/${slug}/vcard`,
};
