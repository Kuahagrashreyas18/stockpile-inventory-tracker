import { api } from "./api";

function buildParams(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });
  return query.toString();
}

export const reportService = {
  getStockSummary: () => api.get("/reports/stock-summary").then((res) => res.data),
  getShipmentsByStatus: () =>
    api.get("/reports/shipments-by-status").then((res) => res.data),
  getDashboardSummary: () => api.get("/reports/dashboard").then((res) => res.data),
  getShipmentsOverTime: (range) =>
    api.get(`/reports/shipments-over-time?${buildParams(range)}`).then((res) => res.data),
  getTopItemsByShipmentVolume: (range) =>
    api
      .get(`/reports/top-items-by-shipment-volume?${buildParams(range)}`)
      .then((res) => res.data),
  getInventoryByCategory: () =>
    api.get("/reports/inventory-by-category").then((res) => res.data),
  getRecentActivity: () =>
    api.get("/dashboard/recent-activity").then((res) => res.data),
};
