import {
  Box,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";

const LABELS = [
  ["Normal", "Normal"],
  ["Cataract", "Cataract"],
  ["Diabetic Retinopathy", "Diabetic Retinopathy"],
  ["Glaucoma", "Glaucoma"],
];

export default function ClinicalAnalyticsCard({ analytics }) {
  if (!analytics) return null;

  const total = analytics.completed_analyses || 0;
  const distribution = analytics.disease_distribution || {};

  return (
    <Card>
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
        <Typography variant="h6">Clinical analytics</Typography>
        <Typography sx={{ mt: 0.4, color: "text.secondary", fontSize: 12.5 }}>
          Statistics calculated from this patient&apos;s completed analyses.
        </Typography>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 2.5 }}>
          <Box sx={{ flex: 1, p: 2, bgcolor: "#F8FAFC", borderRadius: 2.5 }}>
            <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 750 }}>
              COMPLETED ANALYSES
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 800 }}>
              {total}
            </Typography>
          </Box>
          <Box sx={{ flex: 1, p: 2, bgcolor: "#F8FAFC", borderRadius: 2.5 }}>
            <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 750 }}>
              PENDING ANALYSES
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 800 }}>
              {analytics.pending_analyses || 0}
            </Typography>
          </Box>
          <Box sx={{ flex: 1, p: 2, bgcolor: "#F8FAFC", borderRadius: 2.5 }}>
            <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 750 }}>
              AVG. CONFIDENCE
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 800 }}>
              {analytics.average_confidence != null ? `${analytics.average_confidence}%` : "—"}
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ my: 3 }} />

        <Typography sx={{ fontWeight: 750, mb: 1.5 }}>
          Prediction distribution
        </Typography>

        <Stack spacing={1.5}>
          {LABELS.map(([key, label]) => {
            const count = distribution[key] || 0;
            const percentage = total ? (count / total) * 100 : 0;
            return (
              <Box key={key}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 650 }}>{label}</Typography>
                  <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                    {count} {count === 1 ? "analysis" : "analyses"} · {percentage.toFixed(0)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={percentage}
                  sx={{ height: 8, borderRadius: 8, bgcolor: "#EEF2F6" }}
                />
              </Box>
            );
          })}
        </Stack>

        {analytics.confidence_trend?.length > 0 && (
          <>
            <Divider sx={{ my: 3 }} />
            <Typography sx={{ fontWeight: 750, mb: 1.5 }}>
              Confidence history
            </Typography>
            <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 0.5 }}>
              {analytics.confidence_trend.map((point, index) => (
                <Box
                  key={point.analysis_id || index}
                  sx={{
                    minWidth: 110,
                    p: 1.4,
                    border: "1px solid #E4E7EC",
                    borderRadius: 2.5,
                    bgcolor: "#FFFFFF",
                  }}
                >
                  <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                    Visit {index + 1}
                  </Typography>
                  <Typography sx={{ fontSize: 18, fontWeight: 800, mt: 0.4 }}>
                    {point.prediction_probability != null ? `${point.prediction_probability}%` : "—"}
                  </Typography>
                  <Typography sx={{ fontSize: 10.5, color: "text.secondary", mt: 0.3 }} noWrap>
                    {point.predicted_class || "Pending"}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </>
        )}
      </CardContent>
    </Card>
  );
}
