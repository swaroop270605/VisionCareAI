import { useEffect, useMemo, useState } from "react";
import { Box, Chip, Divider, Grid, LinearProgress, MenuItem, Paper, Select, Stack, Typography } from "@mui/material";
import PageHeader from "../../components/Common/PageHeader";
import { searchPatients, getPatientHistory } from "../../services/patientService";
import { getPatientAnalytics } from "../../services/analyticsService";
import { createComparison, getComparison } from "../../services/comparisonService";
import { getUploadUrl } from "../../services/api";
import { formatDateTime } from "../../utils/time";

export default function Comparison() {
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { searchPatients().then((result) => setPatients(result?.patients || [])).catch(() => setError("Unable to load patients.")); }, []);

  useEffect(() => {
    if (!patientId) { setHistory([]); setAnalytics(null); setComparison(null); return; }
    (async () => {
      try {
        const [h, a] = await Promise.all([getPatientHistory(patientId), getPatientAnalytics(patientId)]);
        const completed = (h?.history || []).filter((item) => item.predicted_class != null && item.prediction_probability != null);
        setHistory(completed);
        setAnalytics(a?.success ? a : null);
        if (completed.length >= 2) {
          const previous = completed[completed.length - 2];
          const current = completed[completed.length - 1];
          const created = await createComparison(patientId, previous.analysis_id, current.analysis_id);
          if (created?.comparison_id) {
            const details = await getComparison(created.comparison_id);
            setComparison(details?.success ? details.comparison : null);
          }
        } else setComparison(null);
      } catch (err) { setError(err?.response?.data?.detail || "Unable to load comparison data."); }
    })();
  }, [patientId]);

  const previous = history.length >= 2 ? history[history.length - 2] : null;
  const current = history.length >= 1 ? history[history.length - 1] : null;
  const confidenceChange = previous && current ? Number(current.prediction_probability) - Number(previous.prediction_probability) : null;
  const patient = useMemo(() => patients.find((p) => p.patient_id === patientId), [patients, patientId]);

  return <Box>
    <PageHeader eyebrow="Longitudinal analysis" title="Clinical Comparison" subtitle="Compare two completed retinal examinations to identify prediction, confidence and visual changes over time." />
    {error && <Paper sx={{ p: 2, mb: 2, color: "error.main" }}>{error}</Paper>}
    <Paper sx={{ p: 2.5, borderRadius: 3, mb: 3 }}><Stack direction={{ xs: "column", md: "row" }} alignItems={{ md: "center" }} spacing={2}><Box sx={{ flex: 1 }}><Typography sx={{ fontWeight: 800 }}>Select patient</Typography><Typography sx={{ color: "text.secondary", fontSize: 12.5 }}>The latest two completed analyses will be compared automatically.</Typography></Box><Select value={patientId} onChange={(e) => setPatientId(e.target.value)} displayEmpty fullWidth sx={{ maxWidth: 460 }}><MenuItem value=""><em>Select a patient</em></MenuItem>{patients.map((p) => <MenuItem key={p.patient_id} value={p.patient_id}>{p.patient_name} — {p.hospital_patient_id || p.patient_id}</MenuItem>)}</Select></Stack></Paper>

    {!patientId ? <EmptyComparison text="Select a patient to compare retinal examinations." /> : !previous || !current ? <EmptyComparison text="At least two completed analyses are required for longitudinal comparison." /> : <>
      <Paper sx={{ p: 2, borderRadius: 3, mb: 2.5, bgcolor: "#F8FAFC" }}><Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1}><Typography sx={{ fontWeight: 800 }}>{patient?.patient_name || "Patient"}</Typography><Typography sx={{ color: "text.secondary", fontSize: 12.5 }}>Previous: {formatDateTime(previous.created_at)} · Current: {formatDateTime(current.created_at)}</Typography></Stack></Paper>
      <Grid container spacing={2.2}>
        <Grid size={{ xs: 12, md: 6 }}><ScanCard title="Previous Scan" analysis={previous} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><ScanCard title="Current Scan" analysis={current} /></Grid>
        <Grid size={{ xs: 12 }}><Paper sx={{ p: 2.5, borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800 }}>AI Comparison Summary</Typography><Divider sx={{ my: 2 }} /><Grid container spacing={1.5}><Grid size={{ xs: 12, md: 4 }}><Metric title="Previous prediction" value={comparison?.previous_prediction || previous.predicted_class} /></Grid><Grid size={{ xs: 12, md: 4 }}><Metric title="Current prediction" value={comparison?.current_prediction || current.predicted_class} /></Grid><Grid size={{ xs: 12, md: 4 }}><Metric title="Progression" value={comparison?.progression_status || "Stable"} /></Grid></Grid><Box sx={{ mt: 2.2, p: 2, bgcolor: "#F8FAFC", borderRadius: 2.5 }}><Typography sx={{ fontWeight: 750 }}>Confidence change</Typography><Typography sx={{ mt: .5, fontSize: 24, fontWeight: 850 }}>{confidenceChange != null ? `${confidenceChange > 0 ? "+" : ""}${confidenceChange.toFixed(2)}%` : "—"}</Typography><Typography sx={{ mt: .4, color: "text.secondary", fontSize: 12.5 }}>{comparison?.summary || "No comparison summary available."}</Typography></Box></Paper></Grid>
        <Grid size={{ xs: 12, md: 6 }}><ProbabilityCard title="Previous prediction distribution" analysis={previous} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><ProbabilityCard title="Current prediction distribution" analysis={current} /></Grid>
        <Grid size={{ xs: 12 }}><Paper sx={{ p: 2.5, borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800 }}>Clinical statistics</Typography><Grid container spacing={1.5} sx={{ mt: .5 }}>{[["Completed analyses", analytics?.completed_analyses ?? history.length],["Average confidence", analytics?.average_confidence != null ? `${analytics.average_confidence}%` : "—"],["Confidence change", confidenceChange != null ? `${confidenceChange > 0 ? "+" : ""}${confidenceChange.toFixed(2)}%` : "—"],["Disease categories", Object.values(analytics?.disease_distribution || {}).filter(Boolean).length]].map(([label,value]) => <Grid key={label} size={{ xs: 6, md: 3 }}><Box sx={{ p: 1.8, bgcolor: "#F8FAFC", borderRadius: 2.5 }}><Typography sx={{ fontSize: 10.5, color: "text.secondary", fontWeight: 800 }}>{label}</Typography><Typography sx={{ mt: .5, fontSize: 21, fontWeight: 800 }}>{value}</Typography></Box></Grid>)}</Grid></Paper></Grid>
        <Grid size={{ xs: 12, md: 6 }}><HeatmapCard title="Previous Grad-CAM" analysis={previous} /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><HeatmapCard title="Current Grad-CAM" analysis={current} /></Grid>
      </Grid>
    </>}
  </Box>;
}

function ScanCard({ title, analysis }) { return <Paper sx={{ p: 2.5, borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800 }}>{title}</Typography><Typography sx={{ color: "text.secondary", fontSize: 12, mt: .4 }}>{formatDateTime(analysis.created_at)}</Typography><Box sx={{ mt: 1.5, height: 300, borderRadius: 3, bgcolor: "#F8FAFC", display: "grid", placeItems: "center", overflow: "hidden" }}>{analysis.image_name ? <img src={getUploadUrl(analysis.image_name)} alt={title} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : <Typography color="text.secondary">Retina image unavailable</Typography>}</Box><Stack direction="row" justifyContent="space-between" sx={{ mt: 1.5 }}><Chip label={analysis.predicted_class} color="primary" /><Typography sx={{ fontSize: 22, fontWeight: 850 }}>{analysis.prediction_probability}%</Typography></Stack></Paper>; }
function ProbabilityCard({ title, analysis }) { const items = analysis.prediction_distribution || [{ class: analysis.predicted_class, probability: analysis.prediction_probability }]; return <Paper sx={{ p: 2.5, borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800, mb: 1.8 }}>{title}</Typography><Stack spacing={1.2}>{items.map((item) => <Box key={item.class}><Stack direction="row" justifyContent="space-between"><Typography sx={{ fontSize: 12.5 }}>{item.class}</Typography><Typography sx={{ fontSize: 12.5 }}>{Number(item.probability || 0).toFixed(2)}%</Typography></Stack><LinearProgress variant="determinate" value={Number(item.probability || 0)} sx={{ height: 7, borderRadius: 5 }} /></Box>)}</Stack></Paper>; }
function HeatmapCard({ title, analysis }) { const src = analysis.gradcam_image?.startsWith("http") ? analysis.gradcam_image : getUploadUrl(analysis.gradcam_image); return <Paper sx={{ p: 2.5, borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800 }}>{title}</Typography><Box sx={{ mt: 1.5, minHeight: 260, borderRadius: 3, bgcolor: "#F8FAFC", display: "grid", placeItems: "center", border: "1px dashed #D0D5DD", overflow: "hidden" }}>{src ? <img src={src} alt={title} style={{ maxWidth: "100%", maxHeight: 400 }} /> : <Typography sx={{ color: "text.secondary", p: 3, textAlign: "center", fontSize: 12.5 }}>Grad-CAM is not available until the real trained convolutional model generates it.</Typography>}</Box></Paper>; }
function Metric({ title, value }) { return <Box sx={{ p: 1.8, bgcolor: "#F8FAFC", borderRadius: 2.5 }}><Typography sx={{ fontSize: 10.5, color: "text.secondary", fontWeight: 800, textTransform: "uppercase" }}>{title}</Typography><Typography sx={{ mt: .5, fontWeight: 800 }}>{value}</Typography></Box>; }
function EmptyComparison({ text }) { return <Paper sx={{ p: 6, borderRadius: 3, textAlign: "center", color: "text.secondary" }}>{text}</Paper>; }
