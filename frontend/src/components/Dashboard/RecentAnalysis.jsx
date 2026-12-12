import { useEffect, useState } from "react";
import { Box, Card, CardContent, Divider, Typography } from "@mui/material";
import { getPatientHistory } from "../../services/patientService";
import { formatDateTime } from "../../utils/time";

export default function RecentAnalysis({ patients = [] }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const results = await Promise.allSettled(
        patients.filter((p) => p?.patient_id).map(async (patient) => {
          const result = await getPatientHistory(patient.patient_id);
          return (result?.history || []).map((analysis) => ({ ...analysis, patient_name: patient.patient_name }));
        })
      );
      const data = results.filter((r) => r.status === "fulfilled").flatMap((r) => r.value)
        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 5);
      if (!cancelled) setRows(data);
    }
    if (patients.length) load(); else setRows([]);
    return () => { cancelled = true; };
  }, [patients]);

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6">Recent AI Analysis</Typography>
        <Typography sx={{ color: "text.secondary", fontSize: 13, mt: 0.5 }}>Latest analysis activity from patient records.</Typography>
        <Divider sx={{ my: 1.5 }} />
        {rows.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>No completed analyses found.</Typography>
        ) : rows.map((row) => (
          <Box key={row.analysis_id} sx={{ py: 1.15, display: "flex", justifyContent: "space-between", gap: 2, borderBottom: "1px solid #F2F4F7" }}>
            <Box>
              <Typography sx={{ fontWeight: 750, fontSize: 13 }}>{row.patient_name || "Patient"}</Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{row.analysis_id} · {formatDateTime(row.created_at)}</Typography>
            </Box>
            <Box sx={{ textAlign: "right" }}>
              <Typography sx={{ fontWeight: 750, fontSize: 13 }}>{row.predicted_class || "Pending"}</Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{row.prediction_probability != null ? `${row.prediction_probability}%` : "—"}</Typography>
            </Box>
          </Box>
        ))}
      </CardContent>
    </Card>
  );
}
