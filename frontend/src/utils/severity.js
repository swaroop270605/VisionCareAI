const SEVERITY_COLORS = {
  DiabeticRetinopathy: {
    hex: "#D32F2F",
    rgb: [211, 47, 47],
    label: "High Risk",
  },

  Glaucoma: {
    hex: "#7B1FA2",
    rgb: [123, 31, 162],
    label: "High Risk",
  },

  Cataract: {
    hex: "#F57C00",
    rgb: [245, 124, 0],
    label: "Moderate Risk",
  },

  Normal: {
    hex: "#2E7D32",
    rgb: [46, 125, 50],
    label: "No Abnormality Detected",
  },

  default: {
    hex: "#1565C0",
    rgb: [21, 101, 192],
    label: "Clinical Finding",
  },
};

export function severityColor(predictedClass) {
  if (!predictedClass) {
    return SEVERITY_COLORS.default;
  }

  const normalized = String(predictedClass)
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

  if (normalized === "diabeticretinopathy") {
    return SEVERITY_COLORS.DiabeticRetinopathy;
  }

  if (normalized === "glaucoma") {
    return SEVERITY_COLORS.Glaucoma;
  }

  if (normalized === "cataract") {
    return SEVERITY_COLORS.Cataract;
  }

  if (normalized === "normal") {
    return SEVERITY_COLORS.Normal;
  }

  return SEVERITY_COLORS.default;
}

export default severityColor;