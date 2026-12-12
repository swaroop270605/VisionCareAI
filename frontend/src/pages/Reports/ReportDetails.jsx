import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import jsPDF from "jspdf";
import { Alert, Box, Button, Chip, Divider, Grid, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import PageHeader from "../../components/Common/PageHeader";
import { getReport } from "../../services/reportService";
import { getUploadUrl } from "../../services/api";
import { formatDateTime } from "../../utils/time";
import { severityColor } from "../../utils/severity";
import logo from "../../assets/visioncareai-logo.png";

const NAVY = "#0B1220";
const BLUE = "#2563EB";
const BORDER = "#E4E7EC";
const MUTED = "#667085";
const SOFT = "#F8FAFC";

export default function ReportDetails() {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    getReport(reportId)
      .then((result) => {
        if (result?.success) setReport(result.report);
        else setError(result?.message || "Report not found.");
      })
      .catch((err) => setError(err?.response?.data?.detail || "Unable to load report."));
  }, [reportId]);

  async function imageToDataUrl(url) {
    if (!url) return null;
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const blob = await response.blob();
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      return { data, type: blob.type.includes("png") ? "PNG" : "JPEG" };
    } catch {
      return null;
    }
  }

  async function downloadPDF() {
    if (!report || pdfLoading) return;
    setPdfLoading(true);

    try {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;

      const valueOr = (...values) => {
        for (const value of values) {
          if (value !== undefined && value !== null && String(value).trim() !== "") {
            return String(value).trim();
          }
        }
        return "—";
      };

      // Read the same settings used by the Settings page so the PDF always
      // contains the current doctor and hospital information.
      const safeSettings = (() => {
        const defaults = {
          doctorName: "Dr. John",
          doctorEmail: "doctor@visioncareai.com",
          hospitalName: "VisionCare Hospital",
          hospitalAddress: "Shivamogga",
          hospitalContact: "+91 9876543210",
        };

        try {
          const raw = JSON.parse(localStorage.getItem("visioncareai_settings") || "{}");
          const saved = raw?.settings && typeof raw.settings === "object" ? raw.settings : raw;

          return {
            ...defaults,
            ...saved,
            doctorName: valueOr(
              saved?.doctorName,
              saved?.doctor_name,
              saved?.doctor?.name,
              defaults.doctorName
            ),
            doctorEmail: valueOr(
              saved?.doctorEmail,
              saved?.doctor_email,
              saved?.doctor?.email,
              defaults.doctorEmail
            ),
            hospitalName: valueOr(
              saved?.hospitalName,
              saved?.hospital_name,
              saved?.hospital?.name,
              defaults.hospitalName
            ),
            hospitalAddress: valueOr(
              saved?.hospitalAddress,
              saved?.hospital_address,
              saved?.hospital?.address,
              defaults.hospitalAddress
            ),
            hospitalContact: valueOr(
              saved?.hospitalContact,
              saved?.hospital_contact,
              saved?.hospital?.contact,
              defaults.hospitalContact
            ),
          };
        } catch {
          return defaults;
        }
      })();

      const doctorName = valueOr(report.doctor_name, report.doctor, safeSettings.doctorName);
      const doctorEmail = valueOr(report.doctor_email, report.email, safeSettings.doctorEmail);
      const hospitalName = valueOr(report.hospital_name, report.hospital, safeSettings.hospitalName);
      const hospitalLocation = valueOr(
        report.hospital_location,
        report.hospital_address,
        safeSettings.hospitalAddress
      );
      const hospitalPhone = valueOr(
        report.hospital_phone,
        report.hospital_contact,
        safeSettings.hospitalContact
      );

      // Patient details are populated by the backend report service from the
      // patient record. Include fallback field names for older report documents.
      const patientName = valueOr(
        report.patient_name,
        report.patientName,
        report.name
      );
      const patientPhone = valueOr(
        report.patient_phone,
        report.phone,
        report.patient_contact
      );
      const patientEmail = valueOr(
        report.patient_email,
        report.patientEmail,
        report.email
      );
      const patientAge = valueOr(report.patient_age, report.age);
      const patientGender = valueOr(report.patient_gender, report.gender);

      const severity = severityColor(report.predicted_class);
      const logoImage = await imageToDataUrl(logo);
      const retinalImage = report.image_name
        ? await imageToDataUrl(getUploadUrl(report.image_name))
        : null;

      const heatmapUrl = report.gradcam_image
        ? report.gradcam_image.startsWith("http")
          ? report.gradcam_image
          : getUploadUrl(report.gradcam_image)
        : null;
      const heatmapImage = await imageToDataUrl(heatmapUrl);

      let pageNumber = 1;
      let y = 36;

      const setFont = (style = "normal", size = 8.5, color = [71, 84, 103]) => {
        doc.setFont("helvetica", style);
        doc.setFontSize(size);
        doc.setTextColor(...color);
      };

      const roundedBox = (x, top, w, h, fill = [255, 255, 255], radius = 3) => {
        doc.setFillColor(...fill);
        doc.setDrawColor(228, 231, 236);
        doc.setLineWidth(0.25);
        doc.roundedRect(x, top, w, h, radius, radius, "FD");
      };

      // Thin colored accent tab overlaid on the left edge of a box, without
      // altering the box's own position or size.
      const accentTab = (x, top, h, color) => {
        doc.setFillColor(...color);
        doc.roundedRect(x, top, 1.6, h, 0.8, 0.8, "F");
      };

      const textBlock = (
        text,
        x,
        top,
        w,
        size = 8.5,
        color = [71, 84, 103],
        lineHeight = 4.1,
        style = "normal"
      ) => {
        setFont(style, size, color);
        const lines = doc.splitTextToSize(String(text ?? "—"), w);
        doc.text(lines, x, top);
        return lines.length * lineHeight;
      };

      const field = (x, top, label, value, w) => {
        setFont("bold", 6.2, [130, 140, 158]);
        doc.text(String(label).toUpperCase(), x, top);
        setFont("bold", 8.2, [17, 24, 39]);
        const lines = doc.splitTextToSize(String(value ?? "—"), w);
        doc.text(lines, x, top + 5.1);
        return Math.max(9, lines.length * 3.8 + 5);
      };

      const addHeader = () => {
        // Brand bar
        doc.setFillColor(11, 18, 32);
        doc.rect(0, 0, pageWidth, 24, "F");

        if (logoImage) {
          // Preserve the supplied logo's 1114:767 aspect ratio.
          doc.addImage(logoImage.data, logoImage.type, margin, 3.6, 30, 20.7, undefined, "FAST");
        } else {
          setFont("bold", 10, [255, 255, 255]);
          doc.text("VisionCareAI", margin, 13);
        }

        setFont("normal", 6.9, [167, 176, 192]);
        doc.text("AI-Assisted Retinal Clinical Report", pageWidth - margin, 9.4, { align: "right" });

        setFont("bold", 7.6, [255, 255, 255]);
        doc.text(`${report.report_id || "Report"}`, pageWidth - margin, 14.3, { align: "right" });

        setFont("normal", 6.4, [138, 147, 166]);
        doc.text(formatDateTime(report.created_at), pageWidth - margin, 18.6, { align: "right" });

        doc.setFillColor(37, 99, 235);
        doc.rect(0, 24, pageWidth, 0.9, "F");
      };

      const addFooter = () => {
        // Soft footer band for a more finished, less "thin line" look.
        doc.setFillColor(249, 250, 252);
        doc.rect(0, pageHeight - 16, pageWidth, 16, "F");
        doc.setDrawColor(228, 231, 236);
        doc.setLineWidth(0.3);
        doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

        // Small brand mark to tie the footer back to the header.
        doc.setFillColor(37, 99, 235);
        doc.circle(margin + 0.9, pageHeight - 9.9, 0.9, "F");

        setFont("bold", 6.6, [51, 65, 85]);
        doc.text("VisionCareAI", margin + 3.6, pageHeight - 9.3);
        const brandWidth = doc.getTextWidth("VisionCareAI");

        setFont("normal", 6.6, [130, 140, 158]);
        doc.text(
          "  ·  AI-assisted clinical decision support  ·  Professional clinical judgment remains necessary.",
          margin + 3.6 + brandWidth,
          pageHeight - 9.3
        );

        setFont("bold", 6.6, [51, 65, 85]);
        doc.text(
          `${report.report_id || "Report"}`,
          pageWidth - margin,
          pageHeight - 9.9,
          { align: "right" }
        );
        setFont("normal", 6.3, [130, 140, 158]);
        doc.text(
          `Page ${pageNumber}`,
          pageWidth - margin,
          pageHeight - 6.1,
          { align: "right" }
        );
      };

      const newPage = () => {
        doc.addPage();
        pageNumber += 1;
        addHeader();
        addFooter();
        y = 36;
      };

      const ensure = (needed = 12) => {
        if (y + needed > pageHeight - 21) newPage();
      };

      const section = (title, subtitle = "") => {
        ensure(subtitle ? 16 : 11);
        y += 2;
        setFont("bold", 10.2, [15, 23, 42]);
        doc.text(title, margin, y);
        doc.setFillColor(37, 99, 235);
        doc.roundedRect(margin, y + 2.5, 14, 1, 0.5, 0.5, "F");
        y += 7;
        if (subtitle) {
          y += textBlock(subtitle, margin, y, contentWidth, 7.3, [102, 112, 133], 3.6);
          y += 2;
        }
      };

      const metric = (x, top, w, label, value, accent = [37, 99, 235]) => {
        roundedBox(x, top, w, 20, [249, 250, 252]);
        doc.setFillColor(...accent);
        doc.roundedRect(x, top, 1.5, 20, 0.7, 0.7, "F");
        setFont("bold", 6.1, [130, 140, 158]);
        doc.text(String(label).toUpperCase(), x + 5, top + 7);
        setFont("bold", 10.5, [17, 24, 39]);
        const lines = doc.splitTextToSize(String(value ?? "—"), w - 10);
        doc.text(lines.slice(0, 2), x + 5, top + 14);
      };

      const distribution = Array.isArray(report.prediction_distribution)
        ? report.prediction_distribution
        : [];

      const diseaseEntries = Object.entries(report.disease_distribution || {});
      const diseaseTotal = diseaseEntries.reduce((sum, [, count]) => sum + Number(count || 0), 0) || 1;

      addHeader();
      addFooter();

      // PAGE 1 — patient, clinician and AI finding
      setFont("bold", 17, [15, 23, 42]);
      doc.text("AI-Assisted Retinal Clinical Report", margin, y);
      y += 6;
      y += textBlock(
        "Structured retinal screening report for clinical review and documentation.",
        margin,
        y,
        contentWidth,
        8,
        [102, 112, 133],
        4
      );
      y += 4;

      section("Patient information");
      const half = (contentWidth - 5) / 2;
      const infoTop = y;
      const infoH = 56;
      roundedBox(margin, infoTop, half, infoH);
      roundedBox(margin + half + 5, infoTop, half, infoH);

      field(margin + 5, infoTop + 8, "Patient", patientName, half - 10);
      field(margin + 5, infoTop + 22, "Patient ID", valueOr(report.patient_id), half - 10);
      field(margin + 5, infoTop + 36, "Hospital ID", valueOr(report.hospital_patient_id), half - 10);

      field(margin + half + 10, infoTop + 8, "Age", patientAge, half - 15);
      field(margin + half + 10, infoTop + 22, "Gender", patientGender, half - 15);
      field(margin + half + 10, infoTop + 36, "Patient contact", patientPhone, half - 15);
      field(margin + half + 10, infoTop + 48, "Patient email", patientEmail, half - 15);
      y += infoH + 7;

      section("Clinician & facility");
      const facilityTop = y;
      const facilityH = 46;
      roundedBox(margin, facilityTop, contentWidth, facilityH);
      const third = contentWidth / 3;
      field(margin + 5, facilityTop + 8, "Doctor", doctorName, third - 10);
      field(margin + third + 5, facilityTop + 8, "Hospital", hospitalName, third - 10);
      field(margin + third * 2 + 5, facilityTop + 8, "Doctor email", doctorEmail, third - 10);
      field(margin + 5, facilityTop + 23, "Location", hospitalLocation, third - 10);
      field(margin + third + 5, facilityTop + 23, "Hospital contact", hospitalPhone, third - 10);
      field(margin + third * 2 + 5, facilityTop + 23, "Report date", formatDateTime(report.created_at), third - 10);
      y += facilityH + 7;

      // Page 1 ends after patient and clinician information.
      newPage();

      section("AI clinical finding", "Primary model result and probability distribution.");
      const findingTop = y;
      roundedBox(margin, findingTop, contentWidth, 43, [248, 250, 252]);
      accentTab(margin, findingTop, 43, severity.rgb);

      setFont("bold", 6.6, [130, 140, 158]);
      doc.text("PRIMARY MODEL FINDING", margin + 8, findingTop + 8);
      setFont("bold", 20, severity.rgb);
      doc.text(String(valueOr(report.predicted_class)), margin + 8, findingTop + 20);
      setFont("bold", 9, [22, 163, 74]);
      doc.text(
        `Confidence  ${report.prediction_probability != null ? `${report.prediction_probability}%` : "—"}`,
        margin + 8,
        findingTop + 30
      );
      setFont("normal", 7.2, [71, 84, 103]);
      doc.text(`Status: ${valueOr(report.report_status)}`, margin + 8, findingTop + 36);

      const pillLabel = "AI-GENERATED";
      setFont("bold", 6, severity.rgb);
      const pillW = doc.getTextWidth(pillLabel) + 7;
      doc.setDrawColor(...severity.rgb);
      doc.setLineWidth(0.35);
      doc.roundedRect(pageWidth - margin - 7 - pillW, findingTop + 6, pillW, 6.4, 3.2, 3.2, "S");
      doc.text(pillLabel, pageWidth - margin - 7 - pillW / 2, findingTop + 10.1, { align: "center" });

      setFont("bold", 6.6, [130, 140, 158]);
      doc.text("ANALYSIS ID", pageWidth - margin - 7, findingTop + 20, { align: "right" });
      setFont("bold", 8.2, [17, 24, 39]);
      doc.text(valueOr(report.analysis_id), pageWidth - margin - 7, findingTop + 26, { align: "right" });
      y += 50;

      section("Prediction distribution");
      if (distribution.length) {
        distribution.forEach((item) => {
          ensure(9);
          const probability = Math.max(0, Math.min(100, Number(item.probability || 0)));
          setFont("normal", 7.6, [51, 65, 85]);
          doc.text(String(item.class || "—"), margin, y);
          doc.text(`${probability.toFixed(2)}%`, pageWidth - margin, y, { align: "right" });
          doc.setFillColor(232, 237, 244);
          doc.roundedRect(margin, y + 2.1, contentWidth, 2.4, 1, 1, "F");
          if (probability > 0) {
            doc.setFillColor(37, 99, 235);
            doc.roundedRect(
              margin,
              y + 2.1,
              Math.max(0.8, contentWidth * probability / 100),
              2.4,
              1,
              1,
              "F"
            );
          }
          y += 9;
        });
      } else {
        roundedBox(margin, y, contentWidth, 22, [248, 250, 252]);
        textBlock(
          "No prediction distribution was returned by the model.",
          margin + 6,
          y + 11,
          contentWidth - 12,
          7.8,
          [102, 112, 133],
          4
        );
        y += 29;
      }

      setFont("bold", 15, [15, 23, 42]);
      doc.text("Retinal evidence & clinical analysis", margin, y);
      y += 5;
      y += textBlock(
        "Retinal image evidence and Grad-CAM visualization.",
        margin,
        y,
        contentWidth,
        7.8,
        [102, 112, 133],
        3.8
      );
      y += 6;

      section("Retinal examination");
      if (retinalImage || heatmapImage) {
        const gap = 5;
        const columns = retinalImage && heatmapImage ? 2 : 1;
        const boxW = columns === 2 ? (contentWidth - gap) / 2 : contentWidth;
        const imageH = columns === 2 ? 42 : 52;
        const boxH = imageH + 14;

        if (retinalImage) {
          roundedBox(margin, y, boxW, boxH);
          setFont("bold", 6.5, [71, 84, 103]);
          doc.text("ORIGINAL RETINAL SCAN", margin + 5, y + 7);
          doc.addImage(
            retinalImage.data,
            retinalImage.type,
            margin + 5,
            y + 10,
            boxW - 10,
            imageH,
            undefined,
            "FAST"
          );
        }

        if (heatmapImage) {
          const x = retinalImage ? margin + boxW + gap : margin;
          roundedBox(x, y, boxW, boxH);
          setFont("bold", 6.5, [71, 84, 103]);
          doc.text("GRAD-CAM EXPLAINABILITY", x + 5, y + 7);
          doc.addImage(
            heatmapImage.data,
            heatmapImage.type,
            x + 5,
            y + 10,
            boxW - 10,
            imageH,
            undefined,
            "FAST"
          );
        }
        y += boxH + 7;
      } else {
        roundedBox(margin, y, contentWidth, 34, [248, 250, 252]);
        textBlock(
          "Original retinal image is not available. Grad-CAM will be shown automatically when the trained convolutional model provides a heatmap.",
          margin + 8,
          y + 14,
          contentWidth - 16,
          7.8,
          [102, 112, 133],
          4
        );
        y += 42;
      }

      addFooter();

      doc.save(`VisionCareAI_Report_${report.report_id}.pdf`);
    } finally {
      setPdfLoading(false);
    }
  }

  if (!report && !error) return <Paper sx={{ p: 6, textAlign: "center" }}>Loading report...</Paper>;
  if (error) return <Alert severity="error">{error}</Alert>;

  const distribution = report.prediction_distribution || [];
  const max = Math.max(...distribution.map((item) => Number(item.probability || 0)), 1);
  const imageSrc = report.image_name ? getUploadUrl(report.image_name) : null;
  const heatmapSrc = report.gradcam_image ? (report.gradcam_image.startsWith("http") ? report.gradcam_image : getUploadUrl(report.gradcam_image)) : null;

  return (
    <Box>
      <PageHeader
        eyebrow="Clinical documentation"
        title={`Report ${report.report_id}`}
        subtitle="A structured clinical report containing AI findings, visual evidence, statistics, longitudinal review and doctor's notes."
        action={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate("/reports")}>Back to reports</Button>
            <Button variant="contained" startIcon={<DownloadRoundedIcon />} onClick={downloadPDF} disabled={pdfLoading}>{pdfLoading ? "Preparing PDF..." : "Download PDF"}</Button>
          </Stack>
        }
      />

      <Paper sx={{ p: { xs: 2, md: 2.8 }, mb: 2.2, borderRadius: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2.5} alignItems={{ md: "center" }}>
          <Box component="img" src={logo} alt="VisionCareAI" sx={{ width: 180, height: 82, objectFit: "contain", objectPosition: "left center" }} />
          <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" } }} />
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontSize: 11, color: "text.secondary", fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>AI-assisted retinal clinical report</Typography>
            <Typography variant="h5" sx={{ mt: 0.4, fontWeight: 800 }}>{report.patient_name || "Patient"}</Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: 0.35 }}>Report {report.report_id} · {formatDateTime(report.created_at)}</Typography>
          </Box>
          <Chip color={report.report_status === "Completed" ? "success" : "warning"} label={report.report_status || "Pending"} />
        </Stack>
      </Paper>

      <Grid container spacing={2.2}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 2.5, height: "100%", borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Patient & clinician</Typography>
            <Divider sx={{ my: 1.8 }} />
            <InfoRow label="Patient" value={report.patient_name || report.patientName || report.name || "—"} />
            <InfoRow label="Patient ID" value={report.patient_id || "—"} />
            <InfoRow label="Hospital ID" value={report.hospital_patient_id || "—"} />
            <InfoRow label="Age" value={report.patient_age ?? report.age ?? "—"} />
            <InfoRow label="Gender" value={report.patient_gender || report.gender || "—"} />
            <InfoRow label="Patient phone" value={report.patient_phone || report.phone || report.patient_contact || "—"} />
            <InfoRow label="Patient email" value={report.patient_email || report.patientEmail || report.email || "—"} />
            <InfoRow label="Doctor" value={report.doctor_name || report.doctor || "—"} />
            <InfoRow label="Hospital" value={report.hospital_name || report.hospital || "—"} />
            <InfoRow label="Doctor email" value={report.doctor_email || report.email || "—"} />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper sx={{ p: 2.5, height: "100%", borderRadius: 3, position: "relative", overflow: "hidden" }}>
            <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, bgcolor: severityColor(report.predicted_class).hex }} />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" sx={{ fontWeight: 800 }}>AI clinical finding</Typography>
              <Box sx={{ px: 1.2, py: 0.4, borderRadius: 5, border: `1px solid ${severityColor(report.predicted_class).hex}`, color: severityColor(report.predicted_class).hex, fontSize: 10.5, fontWeight: 800, letterSpacing: ".04em" }}>
                AI-GENERATED
              </Box>
            </Stack>
            <Stack direction="row" justifyContent="space-between" alignItems="end" sx={{ mt: 1.2 }}>
              <Box><Typography sx={{ fontSize: 28, fontWeight: 850, color: severityColor(report.predicted_class).hex }}>{report.predicted_class || "—"}</Typography><Typography sx={{ color: "text.secondary", fontSize: 12.5 }}>Primary model prediction</Typography></Box>
              <Typography sx={{ fontSize: 22, fontWeight: 850 }}>{report.prediction_probability != null ? `${report.prediction_probability}%` : "—"}</Typography>
            </Stack>
            <Divider sx={{ my: 2 }} />
            <Typography sx={{ fontWeight: 750, mb: 1.3 }}>Prediction distribution</Typography>
            <Stack spacing={1.15}>{distribution.length ? distribution.map((item) => <Box key={item.class}><Stack direction="row" justifyContent="space-between"><Typography sx={{ fontSize: 12.5 }}>{item.class}</Typography><Typography sx={{ fontSize: 12.5 }}>{Number(item.probability || 0).toFixed(2)}%</Typography></Stack><LinearProgress variant="determinate" value={(Number(item.probability || 0) / max) * 100} sx={{ height: 7, borderRadius: 5 }} /></Box>) : <Typography color="text.secondary">No distribution returned by the model.</Typography>}</Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}><ImagePanel title="Retinal examination" src={imageSrc} empty="Original retinal image is not available." /></Grid>
        <Grid size={{ xs: 12, md: 6 }}><ImagePanel title="AI explainability" src={heatmapSrc} empty="Grad-CAM is not available until the trained convolutional model generates it." /></Grid>

        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Clinical statistics</Typography>
            <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
              {[["Total analyses", report.total_analyses], ["Completed", report.completed_analyses], ["Pending", report.pending_analyses], ["Average confidence", report.average_confidence != null ? `${report.average_confidence}%` : "—"]].map(([label, value]) => (
                <Grid key={label} size={{ xs: 6, md: 3 }}><Metric label={label} value={value ?? "—"} /></Grid>
              ))}
            </Grid>
            <Divider sx={{ my: 2.3 }} />
            <Typography sx={{ fontWeight: 750 }}>Disease distribution across patient history</Typography>
            <Stack spacing={1.1} sx={{ mt: 1.2 }}>{Object.entries(report.disease_distribution || {}).map(([name, count]) => { const total = Number(report.total_analyses || 0) || 1; const pct = Math.min(100, Number(count || 0) / total * 100); return <Box key={name}><Stack direction="row" justifyContent="space-between"><Typography sx={{ fontSize: 12.5 }}>{name}</Typography><Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{count} · {pct.toFixed(0)}%</Typography></Stack><LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 5 }} /></Box>; })}</Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: "100%" }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Longitudinal assessment</Typography>
            <Grid container spacing={1.4} sx={{ mt: 0.5 }}>
              {[["Previous", report.previous_prediction || "—"], ["Current", report.current_prediction || report.predicted_class || "—"], ["Progression", report.progression_status || "No comparison"], ["Previous confidence", report.previous_probability != null ? `${report.previous_probability}%` : "—"], ["Current confidence", report.current_probability != null ? `${report.current_probability}%` : "—"], ["Confidence change", report.confidence_change != null ? `${report.confidence_change > 0 ? "+" : ""}${report.confidence_change}%` : "—"]].map(([label, value]) => <Grid key={label} size={{ xs: 6, md: 4 }}><Metric label={label} value={value} /></Grid>)}
            </Grid>
            <Box sx={{ mt: 1.8, p: 1.8, bgcolor: SOFT, borderRadius: 2.2 }}><Typography sx={{ color: "text.secondary", fontSize: 12.5, lineHeight: 1.7 }}>{report.comparison_summary || "No comparison summary available."}</Typography></Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: "100%" }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Doctor's clinical notes</Typography>
            <Box sx={{ mt: 1.5, p: 1.8, bgcolor: SOFT, borderRadius: 2.2, minHeight: 130 }}><Typography sx={{ color: "text.secondary", lineHeight: 1.8, whiteSpace: "pre-wrap", fontSize: 13 }}>{report.doctor_notes || "No doctor notes added."}</Typography></Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

function InfoRow({ label, value }) {
  return <Box sx={{ py: 1.05, borderBottom: `1px solid ${BORDER}` }}><Typography sx={{ fontSize: 10.5, color: MUTED, fontWeight: 800, textTransform: "uppercase" }}>{label}</Typography><Typography sx={{ mt: 0.35, fontSize: 13, fontWeight: 650 }}>{value}</Typography></Box>;
}

function Metric({ label, value }) {
  return <Box sx={{ p: 1.6, bgcolor: SOFT, borderRadius: 2.2, border: "1px solid #EEF1F5", minHeight: 72 }}><Typography sx={{ fontSize: 10, color: MUTED, fontWeight: 800, textTransform: "uppercase" }}>{label}</Typography><Typography sx={{ mt: 0.5, fontSize: 17, fontWeight: 800 }}>{value}</Typography></Box>;
}

function ImagePanel({ title, src, empty }) {
  return <Paper sx={{ p: 2.5, borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>{title}</Typography><Box sx={{ minHeight: 300, borderRadius: 2.5, bgcolor: SOFT, display: "grid", placeItems: "center", overflow: "hidden", border: `1px solid ${BORDER}` }}>{src ? <img src={src} alt={title} style={{ width: "100%", maxHeight: 440, objectFit: "contain" }} /> : <Typography sx={{ color: "text.secondary", p: 3, textAlign: "center", fontSize: 12.5 }}>{empty}</Typography>}</Box></Paper>;
}
