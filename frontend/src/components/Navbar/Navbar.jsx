import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../firebase/auth";

const titles = {
  "/": ["Dashboard", "Clinical overview"],
  "/patients": ["Patients", "Patient management"],
  "/analysis": ["AI Analysis", "Clinical AI workspace"],
  "/reports": ["Reports", "Clinical reports"],
  "/settings": ["Settings", "Workspace settings"],
  "/comparison": ["Clinical Comparison", "Longitudinal analysis"],
};

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const match =
    Object.entries(titles).find(
      ([path]) =>
        path !== "/" && location.pathname.startsWith(path)
    )?.[1] || titles[location.pathname] || [
      "Patient Details",
      "Clinical patient record",
    ];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        ml: { xs: 0, md: "264px" },
        width: { xs: "100%", md: "calc(100% - 264px)" },
        bgcolor: "rgba(255,255,255,.94)",
        backdropFilter: "blur(16px)",
        color: "text.primary",
        borderBottom: "1px solid #E4E7EC",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "74px !important",
          justifyContent: "space-between",
          px: { xs: 2, md: 4.5 },
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: "text.secondary",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: ".02em",
            }}
          >
            {match[1]}
          </Typography>
          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 800,
              lineHeight: 1.25,
              letterSpacing: "-.025em",
            }}
          >
            {match[0]}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Tooltip title="Patient search">
            <IconButton
              onClick={() => navigate("/patients")}
              sx={{
                width: 42,
                height: 42,
                border: "1px solid #E4E7EC",
                bgcolor: "#FFFFFF",
              }}
            >
              <SearchRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Notifications">
            <IconButton
              sx={{
                width: 42,
                height: 42,
                border: "1px solid #E4E7EC",
                bgcolor: "#FFFFFF",
              }}
            >
              <NotificationsNoneRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1,
              ml: 0.5,
              pl: 1.5,
              borderLeft: "1px solid #E4E7EC",
            }}
          >
            <Avatar
              sx={{
                width: 38,
                height: 38,
                bgcolor: "#EFF6FF",
                color: "#2563EB",
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              DR
            </Avatar>

            <Box>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 750,
                  lineHeight: 1.2,
                }}
              >
                Doctor
              </Typography>
              <Typography
                sx={{
                  fontSize: 10.5,
                  color: "text.secondary",
                  mt: 0.3,
                }}
              >
                Clinical User
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Sign out">
            <IconButton
              onClick={handleLogout}
              sx={{ color: "text.secondary" }}
            >
              <LogoutRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
