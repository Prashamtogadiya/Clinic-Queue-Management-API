import api from "../api/axiosInstance";

const getData = (response) => response.data;

export const patientService = {
  bookAppointment: async (payload) => getData(await api.post("/appointments", payload)),
  getMyAppointments: async () => getData(await api.get("/appointments/my")),
  getAppointmentDetails: async (id) => getData(await api.get(`/appointments/${id}`)),
  getMyPrescriptions: async () => getData(await api.get("/prescriptions/my")),
  getMyReports: async () => getData(await api.get("/reports/my")),
};
