import { useEffect, useState } from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import StatCard from "../../components/Dashboard/StatCard";
import SystemStatus from "../../components/Dashboard/SystemStatus";
import { searchPatients, getPatientHistory } from "../../services/patientService";
import { getAllReports } from "../../services/reportService";
import { getTimeGreeting } from "../../utils/time";

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({ scans: 0, analyses: 0, reports: 0 });
  const [greeting, setGreeting] = useState(getTimeGreeting());

  useEffect(() => {
    const timer = window.setInterval(() => setGreeting(getTimeGreeting()), 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await searchPatients();
        const rows = result?.patients || [];
        const historyResults = await Promise.allSettled(
          rows.filter((p) => p?.patient_id).map((p) => getPatientHistory(p.patient_id))
        );
        const histories = historyResults
          .filter((r) => r.status === "fulfilled")
          .flatMap((r) => r.value?.history || []);
        const reports = await getAllReports(rows);
        if (cancelled) return;
        setPatients(rows);
        setStats({
          scans: histories.length,
          analyses: histories.filter((item) => item?.analysis_id).length,
          reports: reports.length,
        });
      } catch (error) {
        console.error("Dashboard data load failed:", error);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          mb: 2.6,
          minHeight: { xs: 170, md: 188 },
          px: { xs: 2.5, md: 5 },
          py: { xs: 3, md: 4 },
          borderRadius: 3.5,
          color: "#FFFFFF",
          background: "linear-gradient(135deg,#0B1220 0%,#13224B 62%,#2456C8 100%)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <Box sx={{ position: "absolute", width: 280, height: 280, borderRadius: "50%", bgcolor: "rgba(96,165,250,.10)", right: -100, top: -145 }} />
        <Box sx={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", bgcolor: "rgba(255,255,255,.035)", left: -80, bottom: -120 }} />
        <Box sx={{ position: "relative", maxWidth: 780 }}>
          <Typography sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".12em", color: "#9EC5FF", textTransform: "uppercase" }}>
            Clinical intelligence workspace
          </Typography>
          <Typography sx={{ mt: 0.7, fontSize: { xs: 26, md: 34 }, fontWeight: 800, letterSpacing: "-.04em" }}>
            {greeting}, Doctor
          </Typography>
          <Typography sx={{ mt: 0.9, color: "#D5DDEC", fontSize: { xs: 12.5, md: 13.5 }, lineHeight: 1.65 }}>
            A focused clinical overview of patients, retinal scans, AI analyses and generated reports.
          </Typography>
        </Box>
      </Paper>

      <Grid container spacing={2.1} sx={{ mb: 2.2 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Registered Patients" value={patients.length} icon={<PeopleAltRoundedIcon />} color="#2563EB" helper="Live patient records" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Retina Scans" value={stats.scans} icon={<ImageRoundedIcon />} color="#0F766E" helper="Stored retinal scans" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="AI Analyses" value={stats.analyses} icon={<PsychologyRoundedIcon />} color="#B45309" helper="Analysis records" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Reports" value={stats.reports} icon={<DescriptionRoundedIcon />} color="#6D28D9" helper="Generated clinical reports" />
        </Grid>
      </Grid>

      <Paper sx={{ p: { xs: 2.2, md: 2.7 }, borderRadius: 3.2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>System status</Typography>
        <Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: 0.35, mb: 1.8 }}>
          Current application services and model availability.
        </Typography>
        <SystemStatus compact />
      </Paper>
    </Box>
  );
}
