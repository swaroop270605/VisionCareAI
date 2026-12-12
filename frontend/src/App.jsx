import { Routes, Route, Navigate } from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import ProtectedRoute from "./components/Auth/ProtectedRoute";
import Layout from "./components/Layout/Layout";

// Pages
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import ProjectInfo from "./pages/ProjectInfo/ProjectInfo";

// Patients
import PatientList from "./pages/Patients/PatientList";
import RegisterPatient from "./pages/Patients/RegisterPatient";
import PatientDetails from "./pages/Patients/PatientDetails";

// Reports
import Reports from "./pages/Reports/Reports";

// Settings
import Settings from "./pages/Settings/Settings";
import AIAnalysis from "./pages/AIAnalysis/AIAnalysis";
import ReportDetails from "./pages/Reports/ReportDetails";

// Comparison
import Comparison from "./pages/Comparison/Comparison";

function AppRoutes() {
  return (
    <Layout>
      <Routes>

        {/* Dashboard */}
        <Route path="/" element={<Dashboard />} />

        <Route path="/project-info" element={<ProjectInfo />} />

        {/* Patients */}
        <Route path="/patients" element={<PatientList />} />

        <Route
          path="/patients/register"
          element={<RegisterPatient />}
        />

        <Route
          path="/patients/:patientId"
          element={<PatientDetails />}
        />

        {/* AI Analysis */}
        <Route path="/analysis" element={<AIAnalysis />} />

        {/* Reports */}
        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/:reportId" element={<ReportDetails />} />

        {/* Settings */}
        <Route
          path="/settings"
          element={<Settings />}
        />

        {/* Comparison */}
        <Route
          path="/comparison"
          element={<Comparison />}
        />

        <Route path="/prediction" element={<Navigate to="/analysis" replace />} />

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </Layout>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>

      <Route
        path="/login"
        element={
          user
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppRoutes />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}