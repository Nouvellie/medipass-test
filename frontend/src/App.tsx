import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { DashboardPage } from "./pages/DashboardPage";
import { LicenseDetailPage } from "./pages/LicenseDetailPage";
import { LoginPage } from "./pages/LoginPage";
import { NewLicensePage } from "./pages/NewLicensePage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/licenses"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Ruta restringida estrictamente al rol médico */}
          <Route
            path="/licenses/new"
            element={
              <ProtectedRoute allowedRoles={["medico"]}>
                <NewLicensePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/licenses/:id"
            element={
              <ProtectedRoute>
                <LicenseDetailPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/licenses" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;