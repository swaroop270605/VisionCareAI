import { useState } from "react";
import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { login } from "../../firebase/auth";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    try {
      await login(email, password);

      navigate("/");
    } catch (err) {
      setError("Invalid email or password.");
    }
  };

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#f4f6f8",
      }}
    >
      <Paper
        sx={{
          width: 420,
          p: 5,
          borderRadius: 4,
        }}
        elevation={5}
      >
        <Typography
          variant="h4"
          align="center"
          fontWeight="bold"
          mb={1}
        >
          VisionCareAI
        </Typography>

        <Typography
          align="center"
          color="text.secondary"
          mb={4}
        >
          AI-Based Retinal Disease Detection
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleLogin}>
          <TextField
            fullWidth
            label="Email"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            fullWidth
            variant="contained"
            size="large"
            sx={{ mt: 3 }}
            type="submit"
          >
            Login
          </Button>
        </form>
      </Paper>
    </Box>
  );
}