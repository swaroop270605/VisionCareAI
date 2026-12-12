import api from "./api";

// Create a new patient
export const createPatient = async (patientData) => {
  const response = await api.post("/patient/", patientData);
  return response.data;
};

// Get all patients. The backend has returned slightly different wrappers
// across versions, so normalize them here without changing the API contract.
export const searchPatients = async () => {
  const response = await api.get("/patient/search");
  const data = response.data;

  if (Array.isArray(data)) return { success: true, patients: data };
  if (Array.isArray(data?.patients)) return data;
  if (Array.isArray(data?.data)) return { ...data, patients: data.data };
  if (Array.isArray(data?.results)) return { ...data, patients: data.results };

  return { ...data, patients: [] };
};

// Get one patient by Patient ID
export const getPatient = async (patientId) => {
  const response = await api.get(`/patient/${patientId}`);
  return response.data;
};

// Get patient's analysis/history
export const getPatientHistory = async (patientId) => {
  const response = await api.get(`/patient/history/${patientId}`);
  return response.data;
};

export const updatePatient = async (patientId, patientData) => {
  const response = await api.put(`/patient/${patientId}`, patientData);
  return response.data;
};

export const deletePatient = async (patientId) => {
  const response = await api.delete(`/patient/${patientId}`);
  return response.data;
};
