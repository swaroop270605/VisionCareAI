import { DataGrid } from "@mui/x-data-grid";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import { useNavigate } from "react-router-dom";

export default function PatientTable({ rows }) {
  const navigate = useNavigate();

  const preparedRows = rows.map((row) => ({ ...row }));

  const columns = [
    {
      field: "patient_id",
      headerName: "Patient ID",
      width: 170,
      sortable: true,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={750} color="primary.main">
          {params.value || "Not provided"}
        </Typography>
      ),
    },
    {
      field: "patient_name",
      headerName: "Patient",
      flex: 1.1,
      minWidth: 210,
      renderCell: (params) => (
        <Stack
          direction="row"
          spacing={1.2}
          alignItems="center"
          sx={{ height: "100%" }}
        >
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: "#EFF6FF",
              color: "#2563EB",
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            {(params.value || "P")[0].toUpperCase()}
          </Avatar>

          <Box>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 750,
              }}
            >
              {params.value || "Unnamed patient"}
            </Typography>

            <Typography
              sx={{
                fontSize: 10.5,
                color: "text.secondary",
              }}
            >
              {params.row.email || "No email provided"}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: "hospital_patient_id",
      headerName: "Hospital ID",
      width: 155,
      renderCell: (params) => (
        <Chip
          size="small"
          variant="outlined"
          label={params.value || "Not provided"}
        />
      ),
    },
    {
      field: "age",
      headerName: "Age",
      width: 80,
    },
    {
      field: "gender",
      headerName: "Gender",
      width: 105,
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 145,
    },
    {
      field: "actions",
      headerName: "Action",
      width: 125,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={<VisibilityRoundedIcon />}
          onClick={(event) => {
            event.stopPropagation();
            navigate(`/patients/${params.row.patient_id}`);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <DataGrid
      rows={preparedRows}
      columns={columns}
      getRowId={(row) => row.patient_id}
      pageSizeOptions={[5, 10, 20]}
      initialState={{
        pagination: {
          paginationModel: {
            pageSize: 8,
          },
        },
      }}
      autoHeight
      disableRowSelectionOnClick
      sx={{
        border: 0,
        minHeight: 300,
        "& .MuiDataGrid-columnHeaders": {
          backgroundColor: "#F8FAFC",
          borderBottom: "1px solid #E4E7EC",
        },
        "& .MuiDataGrid-cell": {
          borderBottom: "1px solid #F2F4F7",
        },
      }}
    />
  );
}
