import {
  Avatar,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
  Button,
  Box,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useNavigate } from "react-router-dom";

export default function RecentPatients({ patients = [] }) {
  const navigate = useNavigate();
  const recent = patients.slice(-5).reverse();

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 1.5 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6">Recent patients</Typography>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 12.5,
                mt: 0.45,
              }}
            >
              Most recently registered clinical records
            </Typography>
          </Box>

          <Button
            size="small"
            endIcon={<ArrowForwardRoundedIcon />}
            onClick={() => navigate("/patients")}
          >
            View all
          </Button>
        </Box>

        <Divider sx={{ my: 1.5 }} />

        {recent.length === 0 ? (
          <Box sx={{ py: 5, textAlign: "center" }}>
            <Typography fontWeight={700}>
              No patients yet
            </Typography>
            <Typography
              color="text.secondary"
              sx={{ fontSize: 12.5, mt: 0.5 }}
            >
              Register your first patient to begin.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {recent.map((patient) => (
              <ListItem
                key={patient.patient_id}
                disableGutters
                sx={{
                  py: 1.15,
                  px: 1,
                  borderRadius: 2.5,
                  cursor: "pointer",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
                onClick={() =>
                  navigate(`/patients/${patient.patient_id}`)
                }
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: "#EFF6FF",
                      color: "#2563EB",
                      fontWeight: 800,
                    }}
                  >
                    {(patient.patient_name || "P")[0].toUpperCase()}
                  </Avatar>
                </ListItemAvatar>

                <ListItemText
                  primary={
                    <Typography
                      sx={{ fontWeight: 750, fontSize: 14 }}
                    >
                      {patient.patient_name || "Unnamed patient"}
                    </Typography>
                  }
                  secondary={
                    patient.hospital_patient_id ||
                    "Hospital ID not provided"
                  }
                />

                <ArrowForwardRoundedIcon
                  sx={{ color: "#98A2B3", fontSize: 19 }}
                />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}
