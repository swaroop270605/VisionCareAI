import { useState } from "react";
import {
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  Stack,
} from "@mui/material";

import { createPatient } from "../../services/patientService";

export default function PatientForm({ onPatientCreated }) {
  const [formData, setFormData] = useState({
    hospital_patient_id: "",
    patient_name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
  });

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await createPatient({
        ...formData,
        age: Number(formData.age),
      });

      setFormData({
        hospital_patient_id: "",
        patient_name: "",
        age: "",
        gender: "",
        phone: "",
        email: "",
      });

      if (onPatientCreated) {
        onPatientCreated();
      }
    } catch (error) {
      console.error(error);
      alert("Unable to register patient.");
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 3 }}>
      <Typography variant="h5" mb={3}>
        Register Patient
      </Typography>

      <form onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <TextField
            label="Hospital Patient ID"
            name="hospital_patient_id"
            value={formData.hospital_patient_id}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Patient Name"
            name="patient_name"
            value={formData.patient_name}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Age"
            name="age"
            type="number"
            value={formData.age}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            select
            label="Gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            fullWidth
          >
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>

          <TextField
            label="Phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            fullWidth
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
          >
            Register Patient
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}