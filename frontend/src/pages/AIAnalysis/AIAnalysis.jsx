import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Alert, Box, Button, Chip, CircularProgress, Divider, Grid, MenuItem,
  Paper, Select, Stack, TextField, Typography,
} from "@mui/material";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import PageHeader from "../../components/Common/PageHeader";
import UploadRetinaCard from "../../components/Patients/UploadRetinaCard";
import PredictionResultCard from "../../components/Patients/PredictionResultCard";
import ExplainabilityCard from "../../components/Patients/ExplainabilityCard";
import ClinicalAnalyticsCard from "../../components/Patients/ClinicalAnalyticsCard";
import EmptyState from "../../components/Common/EmptyState";
import { searchPatients, getPatientHistory } from "../../services/patientService";
import { predictRetinaImage, createAnalysis, updateAnalysisNotes } from "../../services/analysisService";
import { getPatientAnalytics } from "../../services/analyticsService";
import { createComparison, getComparison } from "../../services/comparisonService";
import { createReport, getReport } from "../../services/reportService";

export default function AIAnalysis() {
  const [searchParams] = useSearchParams();
  const initialPatientId = searchParams.get("patientId") || "";
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState(initialPatientId);
  const [patient, setPatient] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [analysisId, setAnalysisId] = useState(null);
  const [doctorNotes, setDoctorNotes] = useState("");
  const [savedNote, setSavedNote] = useState(false);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const result = await searchPatients();
        setPatients(result?.patients || []);
      } catch {
        setError("Unable to load patients.");
      } finally {
        setLoadingPatients(false);
      }
    })();
  }, []);

  const selectedPatient = useMemo(
    () => patients.find((item) => item.patient_id === patientId) || null,
    [patients, patientId]
  );

  useEffect(() => {
    if (!patientId) {
      setPatient(null);
      setAnalytics(null);
      return;
    }
    loadPatientContext(patientId);
  }, [patientId]);

  async function loadPatientContext(id) {
    try {
      const [historyResponse, analyticsResponse] = await Promise.all([
        getPatientHistory(id),
        getPatientAnalytics(id),
      ]);
      setPatient(historyResponse?.patient || selectedPatient);
      setAnalytics(analyticsResponse?.success ? analyticsResponse : null);
    } catch {
      setError("Unable to load the selected patient's history.");
    }
  }

  async function refreshContext() {
    if (!patientId) return [];
    const [historyResponse, analyticsResponse] = await Promise.all([
      getPatientHistory(patientId),
      getPatientAnalytics(patientId),
    ]);
    setPatient(historyResponse?.patient || selectedPatient);
    if (analyticsResponse?.success) setAnalytics(analyticsResponse);
    return historyResponse?.history || [];
  }

  async function handleAnalyze(file) {
    if (!patientId || !file) {
      setError("Select a patient before starting the analysis.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      setPrediction(null);
      setComparison(null);
      setReport(null);
      setAnalysisId(null);
      setDoctorNotes("");
      setSavedNote(false);

      const response = await predictRetinaImage(file);
      if (!response?.success) throw new Error("AI prediction failed.");
      const data = response.prediction;

      // Image was rejected by backend validation: show the reason
      // and do not create an empty analysis record.
      if (!data || data.predicted_class == null) {
        throw new Error(
          data?.message ||
            data?.validation?.reason ||
            "This image could not be analyzed. Please upload a clear retinal (fundus) photograph."
        );
      }

      setPrediction(data);

      const saved = await createAnalysis(
        patientId,
        file.name,
        data.predicted_class,
        data.prediction_probability,
        data.top_predictions || [],
        data.explainability?.gradcam_image || null
      );
      if (!saved?.success) throw new Error("Prediction succeeded, but analysis could not be saved.");
      setAnalysisId(saved.analysis_id);

      const history = await refreshContext();
      const completed = history.filter(
        (item) => item.analysis_id !== saved.analysis_id && item.predicted_class != null && item.prediction_probability != null
      );
      if (completed.length) {
        const previous = completed[completed.length - 1];
        const created = await createComparison(patientId, previous.analysis_id, saved.analysis_id);
        if (created?.comparison_id) {
          const details = await getComparison(created.comparison_id);
          if (details?.success) setComparison(details.comparison);
        }
      }
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || "Unable to analyze the retinal image.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveNotes() {
    if (!analysisId) return;
    try {
      setError("");
      await updateAnalysisNotes(analysisId, doctorNotes);
      setSavedNote(true);
    } catch (err) {
      setSavedNote(false);
      setError(err?.response?.data?.detail || "Unable to save doctor's notes.");
    }
  }

  async function handleGenerateReport() {
    if (!analysisId) return;
    try {
      setLoadingReport(true);
      setError("");
      if (doctorNotes.trim()) await updateAnalysisNotes(analysisId, doctorNotes);
      const created = await createReport(patientId, analysisId);
      if (!created?.success) throw new Error("Unable to create report.");
      const details = await getReport(created.report_id);
      if (!details?.success) throw new Error("Report could not be loaded.");
      setReport(details.report);
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || "Unable to generate the report.");
    } finally {
      setLoadingReport(false);
    }
  }

  return (
    <Box>
      <PageHeader
        eyebrow="Clinical AI workspace"
        title="AI Analysis"
        subtitle="Select a patient, analyze a retinal image, review model findings and record the doctor's clinical notes."
      />

      {error && <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setError("")}>{error}</Alert>}

      <Paper sx={{ p: 2.5, borderRadius: 3, mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 800 }}>Select patient</Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: .3 }}>Choose the patient whose retinal scan is being analyzed.</Typography>
          </Box>
          <Select value={patientId} onChange={(e) => setPatientId(e.target.value)} displayEmpty fullWidth sx={{ maxWidth: 460 }} disabled={loadingPatients}>
            <MenuItem value=""><em>Select a patient</em></MenuItem>
            {patients.map((item) => <MenuItem key={item.patient_id} value={item.patient_id}>{item.patient_name} — {item.hospital_patient_id || item.patient_id}</MenuItem>)}
          </Select>
        </Stack>
      </Paper>

      {!patientId ? (
        <EmptyState message="Select a patient to start the AI analysis workflow." />
      ) : (
        <>
          <Section number="01" title="Retinal image analysis" subtitle={patient?.patient_name ? `Analyzing images for ${patient.patient_name}.` : "Upload a fundus image and run the AI classification workflow."} />
          <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, mb: 3 }}><UploadRetinaCard onAnalyze={handleAnalyze} /></Paper>

          <Section number="02" title="AI diagnosis" subtitle="Model prediction and confidence from the latest retinal analysis." />
          <Box sx={{ mb: 3 }}>{loading ? <Paper sx={{ p: 6, textAlign: "center", borderRadius: 3 }}><CircularProgress /><Typography sx={{ mt: 2, fontWeight: 750 }}>Analyzing retinal image...</Typography></Paper> : <PredictionResultCard prediction={prediction} />}</Box>

          <Section number="03" title="Explainable AI" subtitle="Model attention visualization for clinical interpretation." />
          <Box sx={{ mb: 3 }}><ExplainabilityCard prediction={prediction} /></Box>

          <Section number="04" title="Clinical analytics" subtitle="Real statistics calculated from this patient's stored analysis history." />
          <Box sx={{ mb: 3 }}><ClinicalAnalyticsCard analytics={analytics} /></Box>

          <Section number="05" title="Doctor's notes" subtitle="Add clinical observations, recommendations or follow-up instructions." />
          <Paper sx={{ p: 2.5, borderRadius: 3, mb: 3 }}>
            <TextField fullWidth multiline minRows={5} label="Doctor's Notes" placeholder="Write clinical observations, recommendations or follow-up instructions..." value={doctorNotes} onChange={(e) => { setDoctorNotes(e.target.value); setSavedNote(false); }} disabled={!analysisId} />
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5 }}>
              <Typography sx={{ color: savedNote ? "success.main" : "text.secondary", fontSize: 12 }}>{savedNote ? "Doctor's notes saved." : analysisId ? "Notes are attached to the current analysis." : "Analyze an image before adding notes."}</Typography>
              <Button variant="outlined" startIcon={<SaveRoundedIcon />} onClick={handleSaveNotes} disabled={!analysisId}>Save notes</Button>
            </Stack>
          </Paper>

          <Section number="06" title="Longitudinal comparison" subtitle="Compare the latest completed analysis with the previous completed visit." />
          <Paper sx={{ p: 2.5, borderRadius: 3, mb: 3 }}>
            {comparison ? <Grid container spacing={2}><Grid size={{ xs: 12, md: 4 }}><Metric title="Previous prediction" value={comparison.previous_prediction || "—"} /></Grid><Grid size={{ xs: 12, md: 4 }}><Metric title="Current prediction" value={comparison.current_prediction || "—"} /></Grid><Grid size={{ xs: 12, md: 4 }}><Metric title="Progression" value={comparison.progression_status || "—"} /></Grid><Grid size={{ xs: 12 }}><Divider sx={{ my: 1 }} /><Typography sx={{ fontWeight: 750, mb: .7 }}>Clinical summary</Typography><Typography sx={{ color: "text.secondary", lineHeight: 1.7 }}>{comparison.summary}</Typography></Grid></Grid> : <Stack alignItems="center" spacing={1.2} sx={{ py: 3 }}><TimelineRoundedIcon color="disabled" /><Typography sx={{ fontWeight: 750 }}>No comparison available for this visit</Typography><Typography sx={{ color: "text.secondary", fontSize: 12.5 }}>A comparison appears automatically when a previous completed analysis exists.</Typography></Stack>}
          </Paper>

          <Section number="07" title="Medical report" subtitle="Generate the structured report after reviewing the AI result and doctor's notes." />
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} spacing={2}>
              <Box><Typography sx={{ fontWeight: 800 }}>Clinical report</Typography><Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: .4 }}>{report ? `Generated: ${report.report_id}` : analysisId ? "Ready to generate from the current analysis." : "Analyze an image first."}</Typography></Box>
              <Button variant="contained" startIcon={loadingReport ? <CircularProgress size={18} color="inherit" /> : <DescriptionRoundedIcon />} disabled={!analysisId || loadingReport} onClick={handleGenerateReport}>{loadingReport ? "Generating..." : report ? "Generate another report" : "Generate report"}</Button>
            </Stack>
            {report && <Box sx={{ mt: 2, p: 2, bgcolor: "#F8FAFC", borderRadius: 2.5 }}><Chip size="small" color="success" label={report.report_status || "Completed"} /><Typography sx={{ mt: 1, fontWeight: 750 }}>{report.predicted_class || "—"} · {report.prediction_probability != null ? `${report.prediction_probability}%` : "—"}</Typography><Typography sx={{ mt: .5, color: "text.secondary", fontSize: 12.5 }}>{report.doctor_notes || "No doctor notes added."}</Typography></Box>}
          </Paper>
        </>
      )}
    </Box>
  );
}

function Section({ number, title, subtitle }) {
  return <Box sx={{ mb: 1.3 }}><Stack direction="row" spacing={1.2} alignItems="center"><Box sx={{ width: 26, height: 26, borderRadius: "50%", bgcolor: "#EFF6FF", color: "#2563EB", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 900 }}>{number}</Box><Typography variant="h6" sx={{ fontWeight: 800 }}>{title}</Typography></Stack><Typography sx={{ color: "text.secondary", fontSize: 12, mt: .3, ml: 4.8 }}>{subtitle}</Typography></Box>;
}

function Metric({ title, value }) {
  return <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: 2.5 }}><Typography sx={{ fontSize: 10.5, color: "text.secondary", fontWeight: 800, textTransform: "uppercase" }}>{title}</Typography><Typography sx={{ mt: .6, fontSize: 20, fontWeight: 800 }}>{value}</Typography></Box>;
}
