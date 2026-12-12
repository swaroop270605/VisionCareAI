import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import CompareArrowsRoundedIcon from "@mui/icons-material/CompareArrowsRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import HealthAndSafetyRoundedIcon from "@mui/icons-material/HealthAndSafetyRounded";
import logo from "../../assets/visioncareai-logo.png";

const drawerWidth = 264;

const primaryItems = [
  { text: "Dashboard", path: "/", icon: <DashboardRoundedIcon /> },
  { text: "Patients", path: "/patients", icon: <PeopleAltRoundedIcon /> },
  { text: "AI Analysis", path: "/analysis", icon: <PsychologyRoundedIcon /> },
  { text: "Reports", path: "/reports", icon: <DescriptionRoundedIcon /> },
];

const clinicalItems = [
  { text: "Comparison", path: "/comparison", icon: <CompareArrowsRoundedIcon /> },
  { text: "Settings", path: "/settings", icon: <SettingsRoundedIcon /> },
];

export default function Sidebar() {
  const location = useLocation();

  const renderItems = (items) =>
    items.map((item) => {
      const active =
        item.path === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(item.path);

      return (
        <ListItemButton
          key={item.text}
          component={Link}
          to={item.path}
          selected={active}
          sx={{
            minHeight: 46,
            mb: 0.65,
            px: 1.35,
            borderRadius: 2,
            color: active ? "#FFFFFF" : "#A7B0C0",
            "& .MuiListItemIcon-root": {
              color: "inherit",
              minWidth: 38,
            },
            "&.Mui-selected": {
              color: "#FFFFFF",
              bgcolor: "#2563EB",
              boxShadow: "0 6px 18px rgba(37,99,235,.18)",
            },
            "&.Mui-selected:hover": { bgcolor: "#1D4ED8" },
            "&:hover": {
              bgcolor: "rgba(255,255,255,.055)",
              color: "#FFFFFF",
            },
          }}
        >
          <ListItemIcon>{item.icon}</ListItemIcon>
          <ListItemText
            primary={item.text}
            primaryTypographyProps={{
              fontSize: 14,
              fontWeight: active ? 750 : 600,
            }}
          />
        </ListItemButton>
      );
    });

  return (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: "none", md: "block" },
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          border: 0,
          borderRight: "1px solid rgba(255,255,255,.06)",
          bgcolor: "#0B1220",
          color: "#FFFFFF",
          px: 1.5,
        },
      }}
    >
      <Box sx={{ px: 0.7, pt: 2.25, pb: 2.2 }}>
        <Box
          component={Link}
          to="/project-info"
          aria-label="Open VisionCareAI project information"
          sx={{
            width: "100%",
            minHeight: 86,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 2.5,
            px: 1.2,
            py: 1.1,
            bgcolor: "rgba(255,255,255,.025)",
            border: "1px solid rgba(255,255,255,.06)",
            textDecoration: "none",
            cursor: "pointer",
          }}
        >
          <Box
            component="img"
            src={logo}
            alt="VisionCareAI"
            sx={{ width: "100%", maxWidth: 188, height: 76, objectFit: "contain" }}
          />
        </Box>
        <Typography
          sx={{
            mt: 1,
            textAlign: "center",
            color: "#77839A",
            fontSize: 9.5,
            letterSpacing: ".08em",
            fontWeight: 700,
          }}
        >
          RETINAL CLINICAL INTELLIGENCE
        </Typography>
      </Box>

      <Typography className="section-label" sx={{ px: 1.5, mb: 1, color: "#667085", fontSize: 10 }}>
        Workspace
      </Typography>
      <List sx={{ p: 0 }}>{renderItems(primaryItems)}</List>

      <Typography className="section-label" sx={{ px: 1.5, mt: 2.3, mb: 1, color: "#667085", fontSize: 10 }}>
        Clinical
      </Typography>
      <List sx={{ p: 0 }}>{renderItems(clinicalItems)}</List>

      <Box sx={{ mt: "auto", mb: 2 }}>
        <Divider sx={{ borderColor: "rgba(255,255,255,.08)", mb: 1.4 }} />
        <Box sx={{ mx: 0.5, p: 1.45, borderRadius: 2.2, bgcolor: "rgba(255,255,255,.04)" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <HealthAndSafetyRoundedIcon sx={{ color: "#60A5FA", fontSize: 19 }} />
            <Typography sx={{ fontSize: 11.5, fontWeight: 750 }}>Clinical Workspace</Typography>
          </Box>
          <Typography sx={{ fontSize: 10, color: "#667085", mt: 0.7, lineHeight: 1.5 }}>
            AI-assisted retinal screening and patient follow-up.
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
}
