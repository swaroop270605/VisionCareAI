import {
  Card,
  CardContent,
  Typography,
  Divider,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

export default function AnalysisHistoryTable({ history }) {

  const columns = [
    {
      field: "analysis_id",
      headerName: "Analysis ID",
      width: 180,
    },
    {
      field: "predicted_class",
      headerName: "Disease",
      flex: 1,
    },
    {
      field: "prediction_probability",
      headerName: "Confidence",
      width: 140,
      renderCell: (params) => `${params.value}%`,
    },
    {
      field: "created_at",
      headerName: "Date",
      width: 220,
    },
  ];

  return (
    <Card elevation={3}>
      <CardContent>

        <Typography
          variant="h6"
          gutterBottom
        >
          Analysis History
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <DataGrid
          rows={history}
          columns={columns}
          autoHeight
          pageSizeOptions={[5]}
          getRowId={(row) => row.analysis_id}
          disableRowSelectionOnClick
        />

      </CardContent>
    </Card>
  );
}