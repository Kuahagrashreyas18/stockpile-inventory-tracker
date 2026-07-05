import { api } from "./api";

export const authService = {
  login: (username, password) =>
    api.post("/auth/login", { username, password }).then((res) => res.data),
  register: (username, password, role) =>
    api.post("/auth/register", { username, password, role }).then((res) => res.data),
  changePassword: (currentPassword, newPassword) =>
    api.put("/auth/change-password", { currentPassword, newPassword }).then((res) => res.data),
};
