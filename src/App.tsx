import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { EmployeeHome } from "./pages/EmployeeHome";
import { AdminHome } from "./pages/AdminHome";
import { RequireAuth } from "./routes/RequireAuth";

import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-shell">
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <header className="app-bar">
            <div className="app-bar-inner">
              <Link className="brand" to="/">
                AMT2
              </Link>
              <span className="brand-subtitle">Attendance Management Tool 2</span>
            </div>
          </header>

          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/employee"
              element={
                <RequireAuth allowedRole="employee">
                  <EmployeeHome />
                </RequireAuth>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAuth allowedRole="administrator">
                  <AdminHome />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
