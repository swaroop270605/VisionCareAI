import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Paper, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PageHeader from "../../components/Common/PageHeader";
import PatientInfoCard from "../../components/Patients/PatientInfoCard";
import AnalysisHistoryTable from "../../components/Patients/AnalysisHistoryTable";
import { getPatient, getPatientHistory } from "../../services/patientService";

export default function PatientDetails() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true); setError("");
        const [patientResponse, historyResponse] = await Promise.all([getPatient(patientId), getPatientHistory(patientId)]);
        if (!patientResponse?.success) throw new Error("Patient not found.");
        setPatient(patientResponse.patient);
        setHistory(historyResponse?.history || []);
      } catch (err) {
        setError(err?.response?.data?.detail || err?.message || "Unable to load patient information.");
      } finally { setLoading(false); }
    })();
  }, [patientId]);

  if (loading) return <Paper sx={{ p: 6, textAlign: "center" }}><CircularProgress /><Typography sx={{ mt: 2 }}>Loading patient record...</Typography></Paper>;

  return <Box>
    <PageHeader eyebrow="Clinical patient record" title={patient?.patient_name || "Patient details"} subtitle="Patient information and the chronological history of stored retinal analyses." action={<Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate("/patients")}>Back to patients</Button>} />
    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
    {!error && <>
      <Box sx={{ mb: 3 }}><Section number="01" title="Patient profile" subtitle="Core demographic and registration information." /><PatientInfoCard patient={patient} /></Box>
      <Box><Section number="02" title="Analysis history" subtitle="Chronological record of this patient's retinal analyses." /><AnalysisHistoryTable history={history} /></Box>
    </>}
  </Box>;
}

function Section({ number, title, subtitle }) {
  return <Box sx={{ mb: 1.3 }}><Typography sx={{ fontSize: 11, color: "primary.main", fontWeight: 900 }}>0{number}</Typography><Typography variant="h6" sx={{ fontWeight: 800 }}>{title}</Typography><Typography sx={{ color: "text.secondary", fontSize: 12, mt: .3 }}>{subtitle}</Typography></Box>;
}
