import {
  Box,
  Typography,
} from "@mui/material";

import InboxIcon from "@mui/icons-material/Inbox";

export default function EmptyState({
  message = "No data available.",
}) {
  return (
    <Box
      sx={{
        py: 8,
        textAlign: "center",
      }}
    >
      <InboxIcon
        sx={{
          fontSize: 80,
          color: "#90A4AE",
        }}
      />

      <Typography
        variant="h6"
        color="text.secondary"
      >
        {message}
      </Typography>
    </Box>
  );
}