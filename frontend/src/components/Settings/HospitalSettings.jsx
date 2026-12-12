import { useEffect, useState } from "react";
import { Card, CardContent, Typography, TextField, Grid } from "@mui/material";

const STORAGE_KEY = "visioncareai_settings";

export default function HospitalSettings() {
  const [values, setValues] = useState({ hospitalName: "VisionCare Hospital", hospitalAddress: "Shivamogga", hospitalContact: "+91 9876543210" });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      setValues((current) => ({ ...current, ...saved }));
    } catch {}
  }, []);

  const update = (key) => (event) => {
    const next = { ...values, [key]: event.target.value };
    setValues(next);
    const existing = (() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; } })();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, ...next }));
  };

  return (
    <Card elevation={0}>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>Hospital Information</Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}><TextField fullWidth label="Hospital Name" value={values.hospitalName} onChange={update("hospitalName")} /></Grid>
          <Grid size={{ xs: 12 }}><TextField fullWidth label="Hospital Address" value={values.hospitalAddress} onChange={update("hospitalAddress")} /></Grid>
          <Grid size={{ xs: 12 }}><TextField fullWidth label="Contact Number" value={values.hospitalContact} onChange={update("hospitalContact")} /></Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
