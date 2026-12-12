import {
  Card,
  CardContent,
  Typography,
  Divider,
  Chip,
  Stack,
  Button,
} from "@mui/material";

import DownloadIcon from "@mui/icons-material/Download";

export default function ComparisonSummary() {
  return (
    <Card elevation={3}>
      <CardContent>

        <Typography
          variant="h5"
          fontWeight="bold"
          gutterBottom
        >
          AI Comparison Summary
        </Typography>

        <Divider sx={{ mb: 3 }} />

        <Stack spacing={2}>

          <Typography>
            Previous Prediction
          </Typography>

          <Chip
            label="Normal"
            color="success"
          />

          <Typography>
            Current Prediction
          </Typography>

          <Chip
            label="Cataract"
            color="warning"
          />

          <Divider />

          <Typography>
            Confidence Difference
          </Typography>

          <Typography
            variant="h5"
            fontWeight="bold"
          >
            -1.27%
          </Typography>

          <Divider />

          <Typography>
            AI Recommendation
          </Typography>

          <Typography color="text.secondary">
            The latest retinal scan indicates
            possible cataract progression.
            Further ophthalmologist evaluation
            is recommended.
          </Typography>

          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            sx={{ mt: 2 }}
          >
            Download Comparison Report
          </Button>

        </Stack>

      </CardContent>
    </Card>
  );
}