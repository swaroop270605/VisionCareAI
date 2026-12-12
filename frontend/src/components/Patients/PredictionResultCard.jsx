import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";

const normalise = (value) => {
  if (!value) return value;
  if (value === "DiabeticRetinopathy") return "Diabetic Retinopathy";
  return value;
};

export default function PredictionResultCard({ prediction }) {
  if (!prediction) {
    return (
      <Card>
        <CardContent sx={{ p: 3, textAlign: "center", py: 6 }}>
          <VisibilityRoundedIcon sx={{ fontSize: 54, color: "#98A2B3" }} />
          <Typography sx={{ mt: 1.5, fontWeight: 750 }}>
            No AI result yet
          </Typography>
          <Typography sx={{ mt: 0.5, color: "text.secondary", fontSize: 12.5 }}>
            Upload a retinal image above and start the analysis workflow.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const confidence = Number(prediction.prediction_probability || 0);
  const disease = normalise(prediction.predicted_class);
  const healthy = String(disease || "").toLowerCase() === "normal";
  const topPredictions = prediction.top_predictions || [];

  return (
    <Card>
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2}>
          <Box>
            <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 800, letterSpacing: ".06em" }}>
              PRIMARY MODEL FINDING
            </Typography>
            <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mt: 1 }}>
              {healthy ? <CheckCircleRoundedIcon color="success" /> : <WarningAmberRoundedIcon color="warning" />}
              <Typography variant="h5">{disease || "Unknown"}</Typography>
            </Stack>
          </Box>
          <Chip
            color={healthy ? "success" : "warning"}
            label={healthy ? "No abnormality predicted" : "Clinical review recommended"}
            size="small"
          />
        </Stack>

        {prediction.uncertain && (
          <Alert severity="warning" sx={{ mt: 2.5 }}>
            <strong>Low-confidence result.</strong>{" "}
            {prediction.advisory ||
              "The model is not confident about this image. Please have it reviewed by an eye-care professional."}
          </Alert>
        )}

        {Array.isArray(prediction.warnings) &&
          prediction.warnings.map((warning) => (
            <Alert key={warning} severity="info" sx={{ mt: 1.5 }}>
              {warning}
            </Alert>
          ))}

        <Box sx={{ mt: 3, p: 2, borderRadius: 2.5, bgcolor: "#F8FAFC" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 12.5 }}>Prediction confidence</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: 13 }}>{confidence.toFixed(2)}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, Math.max(0, confidence))}
            sx={{ height: 10, borderRadius: 10 }}
          />
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography sx={{ fontWeight: 750, mb: 1.5 }}>Model prediction distribution</Typography>
        {topPredictions.length > 0 ? (
          <Stack spacing={1.4}>
            {topPredictions.map((item) => {
              const probability = Number(item.probability || 0);
              return (
                <Box key={item.class}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.45 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 650 }}>{normalise(item.class)}</Typography>
                    <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{probability.toFixed(2)}%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={probability} sx={{ height: 7, borderRadius: 8 }} />
                </Box>
              );
            })}
          </Stack>
        ) : (
          <Typography sx={{ color: "text.secondary", fontSize: 12.5 }}>
            The model did not return a probability distribution.
          </Typography>
        )}

        <Divider sx={{ my: 3 }} />

        <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 800 }}>
          CLINICAL NOTE
        </Typography>
        <Typography sx={{ mt: 0.8, color: "text.secondary", fontSize: 12.5, lineHeight: 1.7 }}>
          {healthy
            ? "The current model prediction is Normal. Clinical examination and professional judgment remain necessary."
            : "The current model prediction is not Normal. The result should be reviewed by a qualified eye-care professional."}
        </Typography>
      </CardContent>
    </Card>
  );
}
