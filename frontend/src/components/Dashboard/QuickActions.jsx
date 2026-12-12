import {
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
} from "@mui/material";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import { useNavigate } from "react-router-dom";

export default function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    ["Register Patient", <PersonAddRoundedIcon />, "/patients/register", "contained"],
    ["Start Analysis", <UploadFileRoundedIcon />, "/patients", "outlined"],
    ["Open Reports", <DescriptionRoundedIcon />, "/reports", "outlined"],
    ["Clinical Comparison", <PsychologyRoundedIcon />, "/comparison", "outlined"],
  ];

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Typography variant="h6">Quick actions</Typography>
        <Typography
          sx={{
            mt: 0.45,
            mb: 2,
            color: "text.secondary",
            fontSize: 12.5,
          }}
        >
          Common clinical workflows
        </Typography>

        <Grid container spacing={1.2}>
          {actions.map(([label, icon, path, variant]) => (
            <Grid size={{ xs: 12 }} key={label}>
              <Button
                fullWidth
                variant={variant}
                startIcon={icon}
                onClick={() => navigate(path)}
                sx={{
                  justifyContent: "flex-start",
                  minHeight: 46,
                  borderColor: "#E4E7EC",
                }}
              >
                {label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}
