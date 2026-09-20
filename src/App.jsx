import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";

// Admin Imports
import AdminDashboard from "./pages/admin/AdminDashboard";
import AttendanceMonitoring from "./pages/admin/AttendanceMonitoring";
import CreateProfile from "./pages/admin/CreateProfile";
import SalaryManagement from "./pages/admin/SalaryManagement";
import ProjectManagement from "./pages/admin/ProjectManagement";
import DailyProjectTasks from "./pages/admin/DailyProjectTasks";

// HR Imports
import HrDashboard from "./pages/hr/HrDashboard.jsx";
import HrProfile from "./pages/hr/HrProfile.jsx";
import HrLeaves from "./pages/hr/HrLeaves.jsx";
import HrSop from "./pages/hr/HrSop.jsx";

// Trainer / TL Imports
import TlDashboard from "./pages/tl/TlDashboard.jsx";
import TlAttendance from "./pages/tl/TlAttendance.jsx";
import TlLeaves from "./pages/tl/TlLeaves.jsx";
import TlProjects from "./pages/tl/TlProjects.jsx";
import TlAllocations from "./pages/tl/TlAllocations.jsx";
import TlAssignTasks from "./pages/tl/TlAssignTasks.jsx";
import TlSubmissions from "./pages/tl/TlSubmissions.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        {/* ================= ADMIN ROUTES ================= */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/attendance" element={<AttendanceMonitoring />} />
        <Route path="/admin/create-profile" element={<CreateProfile />} />
        <Route path="/admin/salary" element={<SalaryManagement />} />
        <Route path="/admin/projects" element={<ProjectManagement />} />
        <Route path="/admin/daily-tasks" element={<DailyProjectTasks />} />

        {/* ================= HR ROUTES ================= */}
        <Route path="/hr" element={<HrDashboard />} />
        <Route path="/hr/attendance" element={<AttendanceMonitoring />} />
        <Route path="/hr/profile" element={<HrProfile />} />
        <Route path="/hr/leaves" element={<HrLeaves />} />
        <Route path="/hr/sop" element={<HrSop />} />

        {/* ================= TRAINER / TL ROUTES ================= */}
        <Route path="/tl" element={<TlDashboard />} />
        <Route path="/tl/attendance" element={<TlAttendance />} />
        <Route path="/tl/leaves" element={<TlLeaves />} />
        <Route path="/tl/projects" element={<TlProjects />} />
        <Route path="/tl/allocations" element={<TlAllocations />} />
        <Route path="/tl/assign-tasks" element={<TlAssignTasks />} />
        <Route path="/tl/submissions" element={<TlSubmissions />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
