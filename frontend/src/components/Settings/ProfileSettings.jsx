import { useEffect, useState } from "react";
import { Card, CardContent, Typography, TextField, Button, Stack } from "@mui/material";

const STORAGE_KEY = "visioncareai_settings";

export default function ProfileSettings() {
  const [values, setValues] = useState({ doctorName: "Dr. John", doctorEmail: "doctor@visioncareai.com" });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      setValues((current) => ({ ...current, ...saved }));
    } catch {}
  }, []);

  const update = (key) => (event) => {
    const next = { ...values, [key]: event.target.value };
    setValues(next);

    // Persist immediately so reports generated from another page always
    // receive the latest doctor information.
    const existing = (() => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      } catch {
        return {};
      }
    })();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, ...next }));
  };

  const save = () => {
    const existing = (() => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      } catch {
        return {};
      }
    })();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...existing, ...values }));
  };

  return (
    <Card elevation={0}>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>Doctor Profile</Typography>
        <Stack spacing={2}>
          <TextField label="Doctor Name" value={values.doctorName} onChange={update("doctorName")} fullWidth />
          <TextField label="Email" value={values.doctorEmail} onChange={update("doctorEmail")} fullWidth />
          <Button variant="contained" onClick={save}>Save Changes</Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
