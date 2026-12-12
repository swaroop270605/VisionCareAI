import {
  Card,
  CardContent,
  Typography,
  Stack,
  Button,
} from "@mui/material";

export default function PatientActions() {
  return (
    <Card elevation={3}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>

        <Stack spacing={2}>
          <Button variant="contained">
            Upload Retina Scan
          </Button>

          <Button variant="outlined">
            Analysis History
          </Button>

          <Button variant="outlined">
            Reports
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}