import {
  ArrowBackRounded,
  AutoAwesomeRounded,
  GroupsRounded,
  SchoolRounded,
  VisibilityRounded,
} from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const teamMembers = [
  { name: "Sumai CG", usn: "4JN23IS145" },
  { name: "Swaroop N", usn: "4JN23IS151" },
  { name: "Vikas N", usn: "4JN23IS175" },
  { name: "Vikasa D S", usn: "4JN23IS178" },
];

export default function ProjectInfo() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100%",
        py: { xs: 3, md: 5 },
        px: { xs: 1, md: 2 },
        background:
          "radial-gradient(circle at top right, rgba(37,99,235,.10), transparent 32%), #F5F7FB",
      }}
    >
      <Container maxWidth="md">
        <Button
          startIcon={<ArrowBackRounded />}
          onClick={() => navigate("/")}
          sx={{
            mb: 3,
            color: "#2563EB",
            fontWeight: 700,
            textTransform: "none",
          }}
        >
          Back to Dashboard
        </Button>

        <Card
          elevation={0}
          sx={{
            overflow: "hidden",
            borderRadius: 4,
            border: "1px solid #E4E7EC",
            bgcolor: "#FFFFFF",
          }}
        >
          <Box
            sx={{
              px: { xs: 3, md: 5 },
              py: { xs: 4, md: 5 },
              textAlign: "center",
              color: "#FFFFFF",
              background: "linear-gradient(125deg, #0B1220 0%, #1D4ED8 100%)",
            }}
          >
            <Avatar
              sx={{
                width: 64,
                height: 64,
                mx: "auto",
                mb: 2,
                bgcolor: "rgba(96,165,250,.18)",
                color: "#93C5FD",
              }}
            >
              <VisibilityRounded sx={{ fontSize: 36 }} />
            </Avatar>

            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: ".16em",
                color: "#93C5FD",
                mb: 1,
              }}
            >
              VISIONCAREAI
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: 23, md: 31 },
                fontWeight: 850,
                lineHeight: 1.3,
                letterSpacing: "-.03em",
                maxWidth: 700,
                mx: "auto",
              }}
            >
              Deep Learning-Based Classification of Eye Diseases Using
              Retinal Images
            </Typography>

            <Typography
              sx={{
                mt: 2,
                fontSize: 13,
                color: "#DBEAFE",
                letterSpacing: ".04em",
              }}
            >
              FINAL YEAR PROJECT · INFORMATION SCIENCE AND ENGINEERING
            </Typography>
          </Box>

          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
              <AutoAwesomeRounded sx={{ color: "#2563EB" }} />
              <Typography sx={{ fontSize: 19, fontWeight: 800, color: "#101828" }}>
                Project Overview
              </Typography>
            </Stack>

            <Typography
              sx={{
                color: "#667085",
                fontSize: 14,
                lineHeight: 1.9,
                textAlign: "justify",
              }}
            >
              VisionCareAI is an AI-assisted retinal image analysis system
              designed to support the classification of common eye diseases.
              It uses a hybrid deep learning model combining VGG16 and
              EfficientNet to classify retinal images into Normal, Cataract,
              Glaucoma, and Diabetic Retinopathy categories. Grad-CAM
              visualization highlights image regions contributing to the
              model's prediction. The platform provides an interactive
              interface for retinal scan analysis and clinical report
              generation.
            </Typography>

            <Divider sx={{ my: 4, borderColor: "#EAECF0" }} />

            <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
              <SchoolRounded sx={{ color: "#2563EB" }} />
              <Typography sx={{ fontSize: 19, fontWeight: 800, color: "#101828" }}>
                Project Guide
              </Typography>
            </Stack>

            <Box
              sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: "#F8FAFC",
                border: "1px solid #E4E7EC",
              }}
            >
              <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#101828" }}>
                Nagashri B N
              </Typography>
              <Typography sx={{ mt: 0.5, fontSize: 13, color: "#667085" }}>
                Assistant Professor, Department of ISE
              </Typography>
            </Box>

            <Divider sx={{ my: 4, borderColor: "#EAECF0" }} />

            <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
              <GroupsRounded sx={{ color: "#2563EB" }} />
              <Typography sx={{ fontSize: 19, fontWeight: 800, color: "#101828" }}>
                Project Team
              </Typography>
            </Stack>

            <Stack spacing={1.5}>
              {teamMembers.map((member, index) => (
                <Box
                  key={member.usn}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2,
                    borderRadius: 3,
                    border: "1px solid #E4E7EC",
                    bgcolor: "#FFFFFF",
                  }}
                >
                  <Avatar
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: "#EFF6FF",
                      color: "#2563EB",
                      fontSize: 14,
                      fontWeight: 800,
                    }}
                  >
                    {index + 1}
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      sx={{ fontSize: 14, fontWeight: 750, color: "#101828" }}
                    >
                      {member.name}
                    </Typography>
                    <Typography
                      sx={{
                        mt: 0.3,
                        fontSize: 12,
                        color: "#667085",
                        letterSpacing: ".04em",
                      }}
                    >
                      {member.usn}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>

            <Box sx={{ textAlign: "center", mt: 4 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  color: "#98A2B3",
                  fontWeight: 700,
                  letterSpacing: ".12em",
                }}
              >
                DEPARTMENT OF INFORMATION SCIENCE AND ENGINEERING
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
