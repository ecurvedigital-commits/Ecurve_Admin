import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  UserPlus,
  CalendarCheck,
  DollarSign,
  FolderPlus,
  ListTodo,
  LogOut,
  FolderGit2,
  CalendarOff,
  User,
  BellRing,
  FileText,
  Users2,
  ClipboardCheck,
} from "lucide-react";
import logo from "../assets/logo.png";

const Sidebar = ({ role: propRole }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("admin_user") || "{}");
  const role = propRole || user?.role || "admin";

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const adminNavItems = [
    { label: "Admin Overview", icon: LayoutDashboard, path: "/admin" },
    {
      label: "Live Attendance Logs",
      icon: CalendarCheck,
      path: "/admin/attendance",
    },
    { label: "Create Profile", icon: UserPlus, path: "/admin/create-profile" },
    { label: "Salary & Attendance", icon: DollarSign, path: "/admin/salary" },
    { label: "Upload Projects", icon: FolderPlus, path: "/admin/projects" },
    {
      label: "Daily Project Tasks",
      icon: ListTodo,
      path: "/admin/daily-tasks",
    },
  ];

  const hrNavItems = [
    { label: "HR Dashboard", icon: LayoutDashboard, path: "/hr" },
    { label: "Attendance Logs", icon: CalendarCheck, path: "/hr/attendance" },
    { label: "My Profile", icon: User, path: "/hr/profile" },
    { label: "Leave Approvals", icon: CalendarOff, path: "/hr/leaves" },
    { label: "Send Alerts", icon: BellRing, path: "/hr/alerts" },
    { label: "Create SOP", icon: FileText, path: "/hr/sop" },
  ];

  // Trainer Menu including Team Attendance
  const trainerNavItems = [
    { label: "Trainer Dashboard", icon: LayoutDashboard, path: "/tl" },
    { label: "Attendance Logs", icon: CalendarCheck, path: "/tl/attendance" },
    { label: "Leave Approvals", icon: CalendarOff, path: "/tl/leaves" },
    { label: "Assigned Projects", icon: FolderGit2, path: "/tl/projects" },
    { label: "Employee Allocation", icon: Users2, path: "/tl/allocations" },
    { label: "Daily Task Assign", icon: ListTodo, path: "/tl/assign-tasks" },
    {
      label: "Employee Task Updates",
      icon: ClipboardCheck,
      path: "/tl/submissions",
    },
  ];

  const currentNavItems =
    role === "admin"
      ? adminNavItems
      : role === "hr"
        ? hrNavItems
        : trainerNavItems;

  const roleLabel =
    role === "admin"
      ? "SUPER ADMIN"
      : role === "hr"
        ? "HR MANAGER"
        : "TECHNICAL TRAINER";

  const roleBadgeStyle =
    role === "admin"
      ? "bg-sky-50 text-sky-600 border-sky-100"
      : role === "hr"
        ? "bg-purple-50 text-purple-600 border-purple-100"
        : "bg-emerald-50 text-emerald-600 border-emerald-100";

  const getActiveTabStyle = () => {
    if (role === "hr") {
      return "bg-purple-600 text-white shadow-md shadow-purple-600/20";
    }
    if (role === "tl" || role === "trainer") {
      return "bg-emerald-600 text-white shadow-md shadow-emerald-600/20";
    }
    return "bg-sky-500 text-white shadow-md shadow-sky-500/25";
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col justify-between p-5 shrink-0 min-h-screen">
      <div>
        <div className="flex items-center gap-3 px-2 py-3 mb-6">
          <img src={logo} alt="Ecurve Logo" className="h-9 object-contain" />
          <div>
            <h2 className="text-sm font-bold text-slate-800 tracking-wide">
              ECURVE ERP
            </h2>
            <span
              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${roleBadgeStyle}`}
            >
              {roleLabel}
            </span>
          </div>
        </div>

        <nav className="space-y-1.5">
          {currentNavItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? getActiveTabStyle()
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
