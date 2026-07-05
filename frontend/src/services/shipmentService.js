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

export const shipmentService = {
  search: (filters) =>
    api.get(`/shipments?${buildParams(filters).toString()}`).then((res) => res.data),
  getById: (id) => api.get(`/shipments/${id}`).then((res) => res.data),
  create: (shipment) => api.post("/shipments", shipment).then((res) => res.data),
  update: (id, shipment) =>
    api.put(`/shipments/${id}`, shipment).then((res) => res.data),
  remove: (id) => api.delete(`/shipments/${id}`),
  exportCsv: () =>
    api.get("/shipments/export/csv", { responseType: "blob" }).then((res) => {
      triggerDownload(res.data, "shipments.csv");
    }),
};
