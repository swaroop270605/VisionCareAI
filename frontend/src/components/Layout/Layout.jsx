import { Box } from "@mui/material";
import Navbar from "../Navbar/Navbar";
import Sidebar from "../Sidebar/Sidebar";

export default function Layout({ children }) {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Sidebar />
      <Box
        sx={{
          ml: { xs: 0, md: "264px" },
          minHeight: "100vh",
        }}
      >
        <Navbar />
        <Box
          component="main"
          sx={{
            pt: { xs: 9, md: 10.5 },
            px: { xs: 2, sm: 3, lg: 4.5 },
            pb: 5,
          }}
        >
          <Box className="page-shell">{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}
