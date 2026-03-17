import api from "../api/axiosInstance";

const getData = (response) => response.data;

export const adminService = {
  getClinic: async () => getData(await api.get("/admin/clinic")),
  getUsers: async () => getData(await api.get("/admin/users")),
  createUser: async (payload) => getData(await api.post("/admin/users", payload)),
};
