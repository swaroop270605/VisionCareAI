import { Box, Typography } from "@mui/material";

export default function PageHeader({
  title,
  subtitle,
  action,
  eyebrow = "VisionCareAI",
}) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: { xs: "flex-start", md: "center" },
        gap: 2.5,
        mb: 3,
        flexWrap: "wrap",
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 800,
            color: "primary.main",
            letterSpacing: ".08em",
            textTransform: "uppercase",
            mb: 0.6,
          }}
        >
          {eyebrow}
        </Typography>

        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: "#101828",
            fontSize: { xs: 26, md: 32 },
          }}
        >
          {title}
        </Typography>

        {subtitle && (
          <Typography
            sx={{
              mt: 0.65,
              color: "text.secondary",
              fontSize: 13.5,
              maxWidth: 720,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {action && <Box>{action}</Box>}
    </Box>
  );
}
