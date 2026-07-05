import { api } from "./api";

export const userService = {
  getAll: () => api.get("/users").then((res) => res.data),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }).then((res) => res.data),
  toggleActive: (id) => api.put(`/users/${id}/deactivate`).then((res) => res.data),
};
