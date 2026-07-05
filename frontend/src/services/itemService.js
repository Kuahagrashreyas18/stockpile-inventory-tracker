import { api } from "./api";

function buildParams(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v));
    } else {
      params.append(key, value);
    }
  });
  return params;
}

function triggerDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export const itemService = {
  search: (filters) =>
    api.get(`/items?${buildParams(filters).toString()}`).then((res) => res.data),
  getAll: () => api.get("/items/all").then((res) => res.data),
  getById: (id) => api.get(`/items/${id}`).then((res) => res.data),
  getHistory: (id) => api.get(`/items/${id}/history`).then((res) => res.data),
  create: (item) => api.post("/items", item).then((res) => res.data),
  update: (id, item) => api.put(`/items/${id}`, item).then((res) => res.data),
  remove: (id) => api.delete(`/items/${id}`),
  exportCsv: () =>
    api.get("/items/export/csv", { responseType: "blob" }).then((res) => {
      triggerDownload(res.data, "items.csv");
    }),
};
