import {
  Card,
  CardContent,
  Typography,
  Divider,
  Button,
  Stack,
} from "@mui/material";

export default function ReportViewer() {
  return (
    <Card elevation={3}>
      <CardContent>

        <Typography variant="h4" fontWeight="bold">
          VisionCareAI Report
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Typography>
          Patient : John Doe
        </Typography>

        <Typography>
          Disease : Normal
        </Typography>

        <Typography>
          Confidence : 98.47%
        </Typography>

        <Typography sx={{ mt: 2 }}>
          Recommendation
        </Typography>

        <Typography color="text.secondary">
          No major abnormalities detected.
        </Typography>

        <Stack
          direction="row"
          spacing={2}
          mt={4}
        >
          <Button variant="contained">
            Download PDF
          </Button>

          <Button variant="outlined">
            Print
          </Button>
        </Stack>

      </CardContent>
    </Card>
  );
}