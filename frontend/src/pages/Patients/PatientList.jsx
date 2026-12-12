import { useEffect, useState } from "react";
import { Box, Button, Grid, Paper, Stack, Typography } from "@mui/material";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/Common/PageHeader";
import SearchPatient from "../../components/Patients/SearchPatient";
import PatientTable from "../../components/Patients/PatientTable";
import LoadingSpinner from "../../components/Common/LoadingSpinner";
import EmptyState from "../../components/Common/EmptyState";
import { searchPatients } from "../../services/patientService";

export default function PatientList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const result = await searchPatients();
        const data = result?.patients || [];
        setPatients(data);
        setFilteredPatients(data);
        setError("");
      } catch (error) {
        console.error(error);
        setError(error?.response?.data?.detail || "Unable to load patients from the backend.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const keyword = search.toLowerCase().trim();
    setFilteredPatients(keyword ? patients.filter((p) =>
      p.patient_name?.toLowerCase().includes(keyword) ||
      p.hospital_patient_id?.toLowerCase().includes(keyword) ||
      p.patient_id?.toLowerCase().includes(keyword) ||
      p.phone?.toLowerCase().includes(keyword)
    ) : patients);
  }, [search, patients]);

  return (
    <>
      <PageHeader title="Patient directory" subtitle="A focused workspace for registration, search and longitudinal patient review." action={<Button variant="contained" startIcon={<PersonAddRoundedIcon />} onClick={() => navigate("/patients/register")}>Register patient</Button>} />
      {error && <Paper sx={{ p: 2, mb: 2, borderRadius: 3, color: "error.main" }}>{error}</Paper>}
      <Grid container spacing={2.2} sx={{ mb: 2.2 }}>
        <Grid size={{ xs: 12, md: 4 }}><Paper sx={{ p: 2.3, borderRadius: 3, height: "100%" }}><Stack direction="row" spacing={1.5} alignItems="center"><Box sx={{ width: 44, height: 44, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: "#EFF6FF", color: "#2563EB" }}><PeopleAltRoundedIcon /></Box><Box><Typography sx={{ fontSize: 11.5, color: "text.secondary", fontWeight: 700 }}>REGISTERED PATIENTS</Typography><Typography sx={{ fontSize: 25, fontWeight: 800, lineHeight: 1.2 }}>{patients.length}</Typography></Box></Stack></Paper></Grid>
        <Grid size={{ xs: 12, md: 8 }}><Paper sx={{ p: 1, pl: 2, borderRadius: 3, height: "100%", display: "flex", alignItems: "center", gap: 1 }}><SearchRoundedIcon sx={{ color: "#98A2B3" }} /><Box sx={{ flex: 1 }}><SearchPatient value={search} onChange={setSearch} /></Box></Paper></Grid>
      </Grid>
      <Paper sx={{ overflow: "hidden", borderRadius: 3 }}>
        <Box sx={{ px: 2.5, py: 2, borderBottom: "1px solid #E4E7EC" }}><Typography sx={{ fontWeight: 750 }}>Patient records</Typography><Typography sx={{ fontSize: 12, color: "text.secondary", mt: 0.35 }}>{filteredPatients.length} record{filteredPatients.length === 1 ? "" : "s"} shown</Typography></Box>
        {loading ? <LoadingSpinner /> : filteredPatients.length === 0 ? <EmptyState message="No patients match your search." /> : <PatientTable rows={filteredPatients} />}
      </Paper>
    </>
  );
}
