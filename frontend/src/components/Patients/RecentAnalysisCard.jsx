import { Card, CardContent, Chip, Divider, Stack, Typography } from "@mui/material";

export default function RecentAnalysisCard({ analysis }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6">Latest Analysis</Typography>
        <Typography sx={{ color: "text.secondary", fontSize: 13, mt: .5 }}>Most recent AI result</Typography>
        <Divider sx={{ my: 2 }} />
        {analysis ? (
          <Stack spacing={1.3}>
            <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary" fontSize={13}>Result</Typography><Typography fontWeight={800}>{analysis.predicted_class || "Pending"}</Typography></Stack>
            <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary" fontSize={13}>Confidence</Typography><Typography fontWeight={800}>{analysis.prediction_probability != null ? `${analysis.prediction_probability}%` : "—"}</Typography></Stack>
            <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary" fontSize={13}>Status</Typography><Chip size="small" color={analysis.predicted_class ? "success" : "warning"} label={analysis.predicted_class ? "Completed" : "Pending"} /></Stack>
          </Stack>
        ) : <Typography color="text.secondary">No analysis available yet.</Typography>}
      </CardContent>
    </Card>
  );
}
