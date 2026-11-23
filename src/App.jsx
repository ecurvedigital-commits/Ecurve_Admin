import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AttendanceMonitoring from "./pages/admin/AttendanceMonitoring";
import CreateProfile from "./pages/admin/CreateProfile";
import SalaryManagement from "./pages/admin/SalaryManagement";
import ProjectManagement from "./pages/admin/ProjectManagement";
import AddProjectClient from "./pages/admin/AddProjectClient.jsx";
import ActiveClients from "./pages/admin/ActiveClients.jsx";
import LeadGeneration from "./pages/admin/LeadGeneration.jsx";
import InvoiceManagement from "./pages/admin/InvoiceManagement.jsx";
import EmployeeLeaveSummary from "./pages/EmployeeLeaveSummary.jsx";
import AdminContentCreators from "./pages/admin/AdminContentCreators.jsx";

import HrDashboard from "./pages/hr/HrDashboard.jsx";
import HrPunchIn from "./pages/hr/HrPunchIn.jsx";
import HrDailyActiveClientReport from "./pages/hr/HrDailyActiveClientReport.jsx";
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
import TlContentCreators from "./pages/tl/TlContentCreators.jsx";

import DailyTasks from "./pages/DailyTasks.jsx";
import Hrms from "./pages/Hrms/Hrms.jsx";

const getToken = () => {
  return localStorage.getItem("admin_token") || localStorage.getItem("token");
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("admin_user") || "{}");
  } catch {
    return {};
  }
};

const getRolePath = (role = "") => {
  const r = role.toLowerCase();
  if (r === "hr") return "/hr";
  if (r === "trainer" || r === "tl") return "/tl";
  return "/dashboard";
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = getToken();
  const user = getUser();
  const role = (user?.role || "").toLowerCase();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles) {
    const normalizedRoles = allowedRoles.map((r) => r.toLowerCase());
    if (!normalizedRoles.includes(role)) {
      return <Navigate to={getRolePath(role)} replace />;
    }
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const token = getToken();
  const user = getUser();

  if (token) {
    return <Navigate to={getRolePath(user?.role)} replace />;
  }

  return children;
};

const DefaultRedirect = () => {
  const token = getToken();
  const user = getUser();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getRolePath(user?.role)} replace />;
};

function App() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        <Route path="/" element={<DefaultRedirect />} />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hrms"
          element={
            <ProtectedRoute allowedRoles={["admin", "trainer", "tl"]}>
              <Hrms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AttendanceMonitoring />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-profile"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <CreateProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/content-creators"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminContentCreators />
            </ProtectedRoute>
          }
        />
        <Route
          path="/salary"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SalaryManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ProjectManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-project-client"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddProjectClient />
            </ProtectedRoute>
          }
        />
        <Route
          path="/daily-tasks"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <DailyTasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/active-clients"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ActiveClients />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lead-generation"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <LeadGeneration />
            </ProtectedRoute>
          }
        />
        <Route
          path="/invoices"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <InvoiceManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leave-approvals"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <TlLeaves />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leave-summary"
          element={
            <ProtectedRoute allowedRoles={["admin", "hr", "trainer", "tl"]}>
              <EmployeeLeaveSummary />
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
          path="/hr/punch-in"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <HrPunchIn />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/active-client-report"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <HrDailyActiveClientReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/hrms"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <Hrms />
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
          path="/hr/daily-tasks"
          element={
            <ProtectedRoute allowedRoles={["hr", "admin"]}>
              <DailyTasks />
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
          path="/tl/content-creators"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <TlContentCreators />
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
        <Route
          path="/tl/daily-tasks"
          element={
            <ProtectedRoute allowedRoles={["trainer", "tl", "admin"]}>
              <DailyTasks />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<DefaultRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
