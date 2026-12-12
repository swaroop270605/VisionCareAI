import axios from "axios";

export const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getUploadUrl = (imageName) => {
  if (!imageName) {
    return null;
  }

  // If the backend already returned a complete URL,
  // use it directly.
  if (imageName.startsWith("http://") || imageName.startsWith("https://")) {
    return imageName;
  }

  // Backend returns paths such as:
  // /uploads/gradcam_dr.jpg
  //
  // Remove the leading /uploads/ because this function
  // adds /uploads/ itself.
  const fileName = imageName
    .replace(/^\/+/, "")
    .replace(/^uploads\//i, "");

  return `${API_BASE_URL}/uploads/${encodeURIComponent(fileName)}`;
};

export default api;