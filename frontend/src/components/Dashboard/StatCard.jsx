import { Box, Card, CardContent, Typography } from "@mui/material";

export default function StatCard({
  title,
  value,
  icon,
  color = "#2563EB",
  helper = "Live workspace metric",
}) {
  return (
    <Card
      sx={{
        height: "100%",
        position: "relative",
        overflow: "hidden",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 12px 30px rgba(16,24,40,.08)",
        },
        transition: "all .2s ease",
      }}
    >
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Box>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {title}
            </Typography>

            <Typography
              sx={{
                mt: 0.9,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: "-.04em",
              }}
            >
              {value}
            </Typography>

            <Typography
              sx={{
                mt: 0.45,
                fontSize: 11,
                color: "#98A2B3",
              }}
            >
              {helper}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              bgcolor: `${color}12`,
              color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
