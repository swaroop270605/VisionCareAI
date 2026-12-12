import { Avatar, Box, Card, CardContent, Chip, Divider, Grid, Stack, Typography } from "@mui/material";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";

export default function PatientInfoCard({ patient }) {
  if (!patient) return null;
  const fields = [
    ["Hospital ID", patient.hospital_patient_id],
    ["Patient ID", patient.patient_id],
    ["Age", patient.age],
    ["Gender", patient.gender],
    ["Phone", patient.phone],
    ["Email", patient.email],
  ];
  return (
    <Card>
      <CardContent sx={{ p: 2.8 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar sx={{ width: 52, height: 52, bgcolor: "primary.light", color: "primary.main" }}><PersonRoundedIcon /></Avatar>
          <Box><Typography variant="h5">{patient.patient_name}</Typography><Stack direction="row" spacing={1} sx={{ mt: .7 }}><Chip size="small" label="Registered Patient" color="primary" variant="outlined" /></Stack></Box>
        </Stack>
        <Divider sx={{ my: 2.5 }} />
        <Grid container spacing={2}>
          {fields.map(([label, value]) => <Grid size={{ xs: 12, sm: 6 }} key={label}><Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>{label}</Typography><Typography sx={{ mt: .5, fontWeight: 600, fontSize: 14, overflowWrap: "anywhere" }}>{value || "—"}</Typography></Grid>)}
        </Grid>
      </CardContent>
    </Card>
  );
}
