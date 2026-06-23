const BASE_URL = import.meta.env.VITE_API_BASE || "";
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!res.ok) {
    throw new Error(`API request failed: ${res.status} ${res.statusText}`);
  }
  return await res.json();
}
function getFilenameFromDisposition(disposition) {
  if (!disposition) return "download";
  const match = /filename\*=UTF-8''(.+)|filename="?([^";]+)"?/.exec(disposition);
  return decodeURIComponent(match?.[1] || match?.[2] || "download");
}
export const api = {
  categories: {
    getAll: async () => apiFetch("/api/categories"),
    create: async (data) => apiFetch("/api/categories", {
      method: "POST",
      body: JSON.stringify(data)
    }),
    update: async (id, data) => apiFetch(`/api/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),
    delete: async (id) => apiFetch(`/api/categories/${id}`, {
      method: "DELETE"
    })
  },
  expenses: {
    getAll: async (filters) => {
      const params = new URLSearchParams();
      if (filters?.search) params.set("search", filters.search);
      if (filters?.categoryId != null) params.set("categoryId", String(filters.categoryId));
      if (filters?.paymentMethod) params.set("paymentMethod", filters.paymentMethod);
      if (filters?.dateFrom) params.set("dateFrom", filters.dateFrom);
      if (filters?.dateTo) params.set("dateTo", filters.dateTo);
      if (filters?.limit) params.set("limit", String(filters.limit));
      const query = params.toString();
      return apiFetch(`/api/expenses${query ? `?${query}` : ""}`);
    },
    create: async (data) => apiFetch("/api/expenses", {
      method: "POST",
      body: JSON.stringify(data)
    }),
    update: async (id, data) => apiFetch(`/api/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),
    delete: async (id) => apiFetch(`/api/expenses/${id}`, {
      method: "DELETE"
    })
  },
  stats: {
    summary: async (params) => {
      const query = new URLSearchParams();
      if (params?.year) query.set("year", String(params.year));
      if (params?.month) query.set("month", String(params.month));
      return apiFetch(`/api/stats/summary${query.toString() ? `?${query.toString()}` : ""}`);
    }
  },
  settings: {
    getAll: async () => apiFetch("/api/settings"),
    set: async (key, value) => apiFetch("/api/settings", {
      method: "PUT",
      body: JSON.stringify({ key, value })
    })
  },
  backup: {
    exportJSON: async () => {
      const res = await fetch(`${BASE_URL}/api/backup/export-json`);
      if (!res.ok) {
        throw new Error(`API request failed: ${res.status} ${res.statusText}`);
      }
      const disposition = res.headers.get("Content-Disposition");
      const filename = getFilenameFromDisposition(disposition);
      const blob = await res.blob();
      return { blob, filename };
    },
    exportSQLite: async () => {
      const res = await fetch(`${BASE_URL}/api/backup/export-sqlite`);
      if (!res.ok) {
        throw new Error(`API request failed: ${res.status} ${res.statusText}`);
      }
      const disposition = res.headers.get("Content-Disposition");
      const filename = getFilenameFromDisposition(disposition);
      const blob = await res.blob();
      return { blob, filename };
    },
    restore: async (payload) => apiFetch("/api/backup/restore", {
      method: "POST",
      body: JSON.stringify(payload)
    })
  }
};
