import api from "../api/axiosInstance";

const getData = (response) => response.data;

export const receptionistService = {
  getQueueByDate: async (date) => getData(await api.get("/queue", { params: { date } })),
  updateQueueStatus: async (queueId, payload) =>
    getData(await api.patch(`/queue/${queueId}`, payload)),
};
