import { useRef, useState } from "react";

import {
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  Box,
  Paper,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import ImageIcon from "@mui/icons-material/Image";

export default function UploadRetinaCard({ onAnalyze }) {
  const inputRef = useRef();

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const openFilePicker = () => {
    inputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setSelectedFile(file);

    const imageUrl = URL.createObjectURL(file);

    setPreview(imageUrl);
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreview(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const analyzeImage = () => {
    if (!selectedFile) return;

    onAnalyze(selectedFile);
  };

  return (
    <Card elevation={3}>
      <CardContent>

        <Typography
          variant="h6"
          fontWeight="bold"
          gutterBottom
        >
          Upload Retina Scan
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          mb={2}
        >
          Upload a retinal fundus image for AI disease prediction.
        </Typography>

        <input
          ref={inputRef}
          hidden
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />

        {!preview && (
          <Paper
            elevation={0}
            sx={{
              border: "2px dashed #1976d2",
              borderRadius: 3,
              p: 4,
              textAlign: "center",
              bgcolor: "#f8fbff",
            }}
          >
            <ImageIcon
              sx={{
                fontSize: 60,
                color: "#1976d2",
              }}
            />

            <Typography
              sx={{ mt: 2 }}
            >
              No image selected
            </Typography>

            <Button
              variant="contained"
              startIcon={<CloudUploadIcon />}
              sx={{ mt: 3 }}
              onClick={openFilePicker}
            >
              Choose Image
            </Button>
          </Paper>
        )}

        {preview && (
          <Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
              }}
            >
              <img
                src={preview}
                alt="Retina Preview"
                style={{
                  width: "100%",
                  maxHeight: 260,
                  objectFit: "cover",
                  borderRadius: 12,
                }}
              />
            </Box>

            <Typography
              mt={2}
              fontWeight="bold"
            >
              {selectedFile.name}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              {(selectedFile.size / 1024).toFixed(2)} KB
            </Typography>

            <Stack
              direction="row"
              spacing={2}
              mt={3}
            >
              <Button
                fullWidth
                variant="outlined"
                startIcon={<DeleteIcon />}
                color="error"
                onClick={removeImage}
              >
                Remove
              </Button>

              <Button
                fullWidth
                variant="contained"
                startIcon={<CloudUploadIcon />}
                onClick={analyzeImage}
              >
                Analyze
              </Button>
            </Stack>

          </Box>
        )}

      </CardContent>
    </Card>
  );
}