import {
  Card,
  CardContent,
  Typography,
  Divider,
  Box,
  Chip,
} from "@mui/material";

export default function ComparisonCard({
  title,
  image,
  disease,
  confidence,
}) {
  return (
    <Card elevation={3}>
      <CardContent>

        <Typography
          variant="h6"
          fontWeight="bold"
        >
          {title}
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Box
          sx={{
            height: 250,
            borderRadius: 2,
            bgcolor: "#f5f5f5",
            overflow: "hidden",
          }}
        >
          {image ? (
            <img
              src={image}
              alt={title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <Box
              sx={{
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Typography>
                Retina Image
              </Typography>
            </Box>
          )}
        </Box>

        <Typography
          sx={{ mt: 2 }}
        >
          Disease
        </Typography>

        <Chip
          color="primary"
          label={disease}
          sx={{ mt: 1 }}
        />

        <Typography sx={{ mt: 3 }}>
          Confidence
        </Typography>

        <Typography
          variant="h5"
          fontWeight="bold"
        >
          {confidence}%
        </Typography>

      </CardContent>
    </Card>
  );
}