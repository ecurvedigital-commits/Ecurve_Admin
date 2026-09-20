import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AttendanceMonitoring from "./pages/admin/AttendanceMonitoring";
import CreateProfile from "./pages/admin/CreateProfile";
import SalaryManagement from "./pages/admin/SalaryManagement";
import ProjectManagement from "./pages/admin/ProjectManagement";
import DailyProjectTasks from "./pages/admin/DailyProjectTasks";

import HrDashboard from "./pages/hr/HrDashboard.jsx";
import HrProfile from "./pages/hr/HrProfile.jsx";
import HrLeaves from "./pages/hr/HrLeaves.jsx";
import HrSop from "./pages/hr/HrSop.jsx";

import TlDashboard from "./pages/tl/TlDashboard.jsx";
import TlAttendance from "./pages/tl/TlAttendance.jsx";
import TlLeaves from "./pages/tl/TlLeaves.jsx";
import TlProjects from "./pages/tl/TlProjects.jsx";
import TlAllocations from "./pages/tl/TlAllocations.jsx";
import TlAssignTasks from "./pages/tl/TlAssignTasks.jsx";
import TlSubmissions from "./pages/tl/TlSubmissions.jsx";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("admin_user") || "{}");
  const role = user?.role;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === "hr") return <Navigate to="/hr" replace />;
    if (role === "trainer" || role === "tl")
      return <Navigate to="/tl" replace />;
    return <Navigate to="/admin" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("admin_user") || "{}");
  const role = user?.role;

  if (token) {
    if (role === "hr") return <Navigate to="/hr" replace />;
    if (role === "trainer" || role === "tl")
      return <Navigate to="/tl" replace />;
    return <Navigate to="/admin" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/attendance"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AttendanceMonitoring />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/create-profile"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <CreateProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/salary"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SalaryManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/projects"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ProjectManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/daily-tasks"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <DailyProjectTasks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <HrDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/attendance"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <AttendanceMonitoring />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/profile"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <HrProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/leaves"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <HrLeaves />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/sop"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <HrSop />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tl"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tl/attendance"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tl/leaves"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlLeaves />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tl/projects"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlProjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tl/allocations"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlAllocations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tl/assign-tasks"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlAssignTasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tl/submissions"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlSubmissions />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
