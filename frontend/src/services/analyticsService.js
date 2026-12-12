import api from "./api";

export const getPatientAnalytics = async (patientId) => {
  const response = await api.get(`/analytics/patient/${patientId}`);
  return response.data;
};
