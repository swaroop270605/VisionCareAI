import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#2563EB", dark: "#1D4ED8", light: "#EFF6FF" },
    secondary: { main: "#0F766E", light: "#ECFEFF" },
    success: { main: "#16A34A", light: "#F0FDF4" },
    warning: { main: "#D97706", light: "#FFFBEB" },
    error: { main: "#DC2626", light: "#FEF2F2" },
    background: { default: "#F6F8FC", paper: "#FFFFFF" },
    text: { primary: "#101828", secondary: "#667085" },
    divider: "#E4E7EC",
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "Inter, Poppins, Roboto, Arial, sans-serif",
    h3: { fontWeight: 800, letterSpacing: "-0.04em" },
    h4: { fontWeight: 800, letterSpacing: "-0.035em" },
    h5: { fontWeight: 750, letterSpacing: "-0.025em" },
    h6: { fontWeight: 750, letterSpacing: "-0.015em" },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: "#F6F8FC" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #E4E7EC",
          boxShadow: "0 6px 24px rgba(16, 24, 40, 0.045)",
          borderRadius: 18,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: "1px solid #E4E7EC",
          boxShadow: "0 6px 24px rgba(16, 24, 40, 0.035)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          minHeight: 42,
          paddingInline: 16,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 700, borderRadius: 8 },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined", fullWidth: true },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 0,
          "& .MuiDataGrid-columnHeaders": {
            background: "#F8FAFC",
            borderBottom: "1px solid #E4E7EC",
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 750,
            color: "#475467",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "1px solid #F2F4F7",
          },
          "& .MuiDataGrid-row:hover": {
            background: "#F8FAFC",
          },
        },
      },
    },
  },
});

export default theme;
