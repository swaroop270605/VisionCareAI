import { Box, Card, CardContent, Chip, Typography } from "@mui/material";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import ImageNotSupportedRoundedIcon from "@mui/icons-material/ImageNotSupportedRounded";
import { getUploadUrl } from "../../services/api";

export default function ExplainabilityCard({ prediction }) {
  const explainability = prediction?.explainability;

  const available = Boolean(
    explainability?.gradcam_available &&
      explainability?.gradcam_image
  );

  const gradcamUrl = available
    ? explainability.gradcam_image?.startsWith("http")
      ? explainability.gradcam_image
      : getUploadUrl(explainability.gradcam_image)
    : null;

  return (
    <Card>
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
            alignItems: "flex-start",
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PsychologyRoundedIcon sx={{ fontSize: 22 }} />
              <Typography variant="h6">
                AI explainability
              </Typography>
            </Box>

            <Typography
              sx={{
                mt: 0.4,
                color: "text.secondary",
                fontSize: 12.5,
              }}
            >
              Grad-CAM highlights the image regions that influence the model
              prediction.
            </Typography>
          </Box>

          <Chip
            size="small"
            icon={<PsychologyRoundedIcon />}
            label={available ? "Available" : "Pending model support"}
            color={available ? "success" : "default"}
          />
        </Box>

        <Box
          sx={{
            mt: 2.5,
            minHeight: 280,
            borderRadius: 3,
            border: "1px dashed #D0D5DD",
            bgcolor: "#F8FAFC",
            display: "grid",
            placeItems: "center",
            p: 3,
            textAlign: "center",
            overflow: "hidden",
          }}
        >
          {available ? (
            <img
              src={gradcamUrl}
              alt="Grad-CAM heatmap"
              style={{
                maxWidth: "100%",
                maxHeight: 420,
                borderRadius: 14,
                objectFit: "contain",
              }}
            />
          ) : (
            <Box>
              <ImageNotSupportedRoundedIcon
                sx={{ fontSize: 54, color: "#98A2B3" }}
              />

              <Typography sx={{ mt: 1.5, fontWeight: 750 }}>
                Grad-CAM heatmap not available yet
              </Typography>

              <Typography
                sx={{
                  mt: 0.6,
                  color: "text.secondary",
                  fontSize: 12.5,
                  maxWidth: 520,
                }}
              >
                The Grad-CAM heatmap will appear when the trained convolutional
                model generates an explanation for the prediction.
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}