import api from "./api";

export const predictRetinaImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("/predict/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const createAnalysis = async (
  patientId,
  imageName,
  predictedClass,
  predictionProbability,
  predictionDistribution = [],
  gradcamImage = null
) => {
  const response = await api.post("/analysis/", {
    patient_id: patientId,
    image_name: imageName,
    predicted_class: predictedClass,
    prediction_probability: predictionProbability,
    prediction_distribution: predictionDistribution,
    gradcam_image: gradcamImage,
  });
  return response.data;
};

export const updateAnalysisNotes = async (analysisId, doctorNotes) => {
  const response = await api.put(`/analysis/${analysisId}/notes`, {
    doctor_notes: doctorNotes,
  });
  return response.data;
};
