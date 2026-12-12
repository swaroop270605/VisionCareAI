import { useEffect, useMemo, useState } from "react";
import { Box, Button, Grid, Paper, Stack, TextField, Typography } from "@mui/material";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import PageHeader from "../../components/Common/PageHeader";
import ReportTable from "../../components/Reports/ReportTable";
import { useNavigate } from "react-router-dom";
import { searchPatients } from "../../services/patientService";
import { getAllReports } from "../../services/reportService";
import LoadingSpinner from "../../components/Common/LoadingSpinner";

export default function Reports() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const patientResult = await searchPatients();
        setReports(await getAllReports(patientResult?.patients || []));
      } catch (error) {
        console.error("Report list load failed:", error);
        setReports([]);
      } finally { setLoading(false); }
    })();
  }, []);

  const filteredReports = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return reports;
    return reports.filter((report) => [report.report_id, report.patient_name, report.patient_id, report.hospital_patient_id, report.predicted_class].some((value) => String(value || "").toLowerCase().includes(keyword)));
  }, [reports, search]);

  return <>
    <PageHeader title="Clinical reports" subtitle="Review generated AI-assisted reports and export finalized findings for clinical use." />
    <Grid container spacing={2.2} sx={{ mb: 2.2 }}>
      <Grid size={{ xs: 12, md: 4 }}><Paper sx={{ p: 2.5, height: "100%", borderRadius: 3 }}><Stack direction="row" spacing={1.5} alignItems="center"><Box sx={{ width: 46, height: 46, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: "#F5F3FF", color: "#7C3AED" }}><DescriptionRoundedIcon /></Box><Box><Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 800, textTransform: "uppercase" }}>Report workspace</Typography><Typography variant="h6">Clinical documentation</Typography></Box></Stack></Paper></Grid>
      <Grid size={{ xs: 12, md: 8 }}><Paper sx={{ p: 2.5, height: "100%", borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}><Box><Typography sx={{ fontWeight: 750 }}>Generate reports from a patient record</Typography><Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: .4 }}>Open AI Analysis to create a report after reviewing the analysis and doctor's notes.</Typography></Box><Button variant="outlined" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/analysis")} sx={{ flexShrink: 0 }}>AI Analysis</Button></Paper></Grid>
    </Grid>
    <Paper sx={{ overflow: "hidden", borderRadius: 3 }}>
      <Box sx={{ px: 2.5, py: 2, borderBottom: "1px solid #E6EAF0" }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} spacing={1.5}>
          <Box><Typography variant="subtitle1" fontWeight={700}>Generated Reports</Typography><Typography variant="body2" color="text.secondary">Search by patient name, patient ID, report ID or AI result.</Typography></Box>
          <TextField size="small" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports..." sx={{ width: { xs: "100%", md: 360 } }} InputProps={{ startAdornment: <SearchRoundedIcon sx={{ color: "text.secondary", mr: 1 }} /> }} />
        </Stack>
      </Box>
      {loading ? <LoadingSpinner /> : <ReportTable reports={filteredReports} />}
    </Paper>
  </>;
}
