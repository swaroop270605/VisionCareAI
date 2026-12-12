import { useEffect, useState } from "react";

import {
  Typography,
  Divider,
  Snackbar,
  Alert,
  Paper,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";

import PatientForm from "../../components/Forms/PatientForm";

import { searchPatients } from "../../services/patientService";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [open, setOpen] = useState(false);

  const loadPatients = async () => {
    try {
      const result = await searchPatients();

      const rows = (result.patients || []).map((patient) => ({
        id: patient.patient_id,
        ...patient,
      }));

      setPatients(rows);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handlePatientCreated = async () => {
    await loadPatients();
    setOpen(true);
  };

  const columns = [
    {
      field: "hospital_patient_id",
      headerName: "Hospital ID",
      width: 150,
    },
    {
      field: "patient_name",
      headerName: "Patient Name",
      flex: 1,
    },
    {
      field: "age",
      headerName: "Age",
      width: 90,
    },
    {
      field: "gender",
      headerName: "Gender",
      width: 120,
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 150,
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
    },
  ];

  return (
    <>
      <PatientForm onPatientCreated={handlePatientCreated} />

      <Divider sx={{ my: 4 }} />

      <Typography variant="h5" mb={2}>
        Registered Patients
      </Typography>

      <Paper sx={{ height: 500 }}>
        <DataGrid
          rows={patients}
          columns={columns}
          pageSizeOptions={[5, 10, 20]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5,
              },
            },
          }}
        />
      </Paper>

      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={() => setOpen(false)}
      >
        <Alert severity="success" variant="filled">
          Patient Registered Successfully
        </Alert>
      </Snackbar>
    </>
  );
}