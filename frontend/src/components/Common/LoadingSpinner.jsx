import { Box, CircularProgress, Typography } from "@mui/material";

export default function LoadingSpinner({
  text = "Loading...",
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        py: 6,
      }}
    >
      <CircularProgress size={60} />

      <Typography
        sx={{ mt: 2 }}
        color="text.secondary"
      >
        {text}
      </Typography>
    </Box>
  );
}