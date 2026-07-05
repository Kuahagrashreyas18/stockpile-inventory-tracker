import { api } from "./api";

export const warehouseService = {
  getSummary: () => api.get("/warehouses/summary").then((res) => res.data),
};
