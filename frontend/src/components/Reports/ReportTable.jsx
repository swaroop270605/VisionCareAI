import { Box, Typography, Chip, Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import { useNavigate } from "react-router-dom";
import { formatDateTime } from "../../utils/time";

export default function ReportTable({ reports = [] }) {
  const navigate = useNavigate();
  const rows = reports.map((report, index) => ({ ...report, id: report.report_id || `report-${index}` }));
  const columns = [
    { field: "report_id", headerName: "Report ID", width: 160 },
    { field: "patient_name", headerName: "Patient", flex: 1.2, minWidth: 180 },
    { field: "predicted_class", headerName: "AI Result", flex: 1, minWidth: 150 },
    { field: "prediction_probability", headerName: "Confidence", width: 120, renderCell: (p) => p.value != null ? `${p.value}%` : "—" },
    { field: "created_at", headerName: "Date", width: 190, renderCell: (p) => formatDateTime(p.value) },
    { field: "report_status", headerName: "Status", width: 130, renderCell: (p) => <Chip size="small" color={p.value === "Completed" ? "success" : "warning"} label={p.value || "Pending"} /> },
    { field: "actions", headerName: "Action", width: 130, sortable: false, renderCell: (p) => <Button size="small" variant="outlined" startIcon={<VisibilityRoundedIcon />} onClick={() => navigate(`/reports/${p.row.report_id}`)}>View</Button> },
  ];
  return <Box><DataGrid rows={rows} columns={columns} pageSizeOptions={[5, 10, 20]} autoHeight disableRowSelectionOnClick hideFooter={rows.length === 0} sx={{ border: 0, minHeight: 180 }} slots={{ noRowsOverlay: () => <Box sx={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", color: "text.secondary" }}>No reports found.</Box> }} /></Box>;
}
