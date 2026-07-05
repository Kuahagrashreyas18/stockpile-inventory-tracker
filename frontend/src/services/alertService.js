import { api } from "./api";

export const alertService = {
  getLowStock: () => api.get("/alerts/low-stock").then((res) => res.data),
  reorder: (itemId) => api.post(`/items/${itemId}/reorder`).then((res) => res.data),
};
