import api from "../api/axiosInstance";

const getData = (response) => response.data;

export const doctorService = {
  getTodayQueue: async () => getData(await api.get("/doctor/queue")),
  addPrescription: async (appointmentId, payload) =>
    getData(await api.post(`/prescriptions/${appointmentId}`, payload)),
  addReport: async (appointmentId, payload) =>
    getData(await api.post(`/reports/${appointmentId}`, payload)),
};
