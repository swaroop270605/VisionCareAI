import api from "./api";

export const createReport = async (patientId, analysisId) => {
  const response = await api.post("/report/", {
    patient_id: patientId,
    analysis_id: analysisId,
  });
  return response.data;
};

export const getReport = async (reportId) => {
  const response = await api.get(`/report/${reportId}`);
  return response.data;
};

export const getPatientReports = async (patientId) => {
  const response = await api.get(`/report/patient/${patientId}`);
  return response.data;
};

export const getAllReports = async (patients = []) => {
  const results = await Promise.allSettled(
    patients
      .filter((patient) => patient?.patient_id)
      .map(async (patient) => {
        const result = await getPatientReports(patient.patient_id);
        const reports = Array.isArray(result?.reports) ? result.reports : [];
        return reports.map((report) => ({
          ...report,
          patient_name: report.patient_name || patient.patient_name,
          patient_id: report.patient_id || patient.patient_id,
        }));
      })
  );

  return results
    .filter((result) => result.status === "fulfilled")
    .flatMap((result) => result.value)
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
};
