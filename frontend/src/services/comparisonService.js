import api from "./api";

export const createComparison = async (patientId, previousAnalysisId, currentAnalysisId) => {
  const response = await api.post("/comparison/", {
    patient_id: patientId,
    previous_analysis_id: previousAnalysisId,
    current_analysis_id: currentAnalysisId,
  });
  return response.data;
};

export const getComparison = async (comparisonId) => {
  const response = await api.get(`/comparison/${comparisonId}`);
  return response.data;
};
