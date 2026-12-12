import { Box, Stack, Typography } from "@mui/material";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import SmartToyRoundedIcon from "@mui/icons-material/SmartToyRounded";

const items = [
  { label: "Backend API", status: "Online", icon: <StorageRoundedIcon /> },
  { label: "Firebase", status: "Connected", icon: <CheckCircleRoundedIcon /> },
  { label: "AI Model", status: "Ready", icon: <SmartToyRoundedIcon /> },
];

export default function SystemStatus({ compact = false }) {
  return (
    <Stack direction={compact ? { xs: "column", sm: "row" } : "column"} spacing={1.1}>
      {items.map((item) => (
        <Box key={item.label} sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, px: 1.5, py: 1.15, bgcolor: "#F8FAFC", border: "1px solid #EEF1F5", borderRadius: 2.2 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box sx={{ color: "#2563EB", display: "grid", placeItems: "center" }}>{item.icon}</Box>
            <Typography sx={{ fontSize: 12.5, fontWeight: 750 }}>{item.label}</Typography>
          </Stack>
          <Typography sx={{ px: 1, py: 0.35, borderRadius: 1.2, bgcolor: "#DCFCE7", color: "#15803D", fontSize: 10.5, fontWeight: 800 }}>
            {item.status}
          </Typography>
        </Box>
      ))}
    </Stack>
  );
}
