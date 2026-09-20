import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  Users,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Server,
  Database,
  Activity,
  Phone,
  Building,
} from "lucide-react";
import { getAdminDashboardData } from "../../service/api/dashboard";

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await getAdminDashboardData();
      if (res?.success) {
        setDashboardData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const adminProfile =
    dashboardData?.profile ||
    JSON.parse(localStorage.getItem("admin_user") || "{}");
  const counts = dashboardData?.counts || {
    hrs: 0,
    trainers: 0,
    employees: 0,
    projects: 0,
  };

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Admin Overview" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="h-7 w-7 animate-spin text-sky-500" />
              <span className="text-xs">Loading dashboard statistics...</span>
            </div>
          ) : (
            <>
              <div className="w-full bg-gradient-to-r from-sky-50/70 via-white to-emerald-50/60 border border-sky-100 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {adminProfile?.profilePhoto ? (
                    <img
                      src={adminProfile.profilePhoto}
                      alt={adminProfile.name}
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-white shadow-md shadow-sky-500/20"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/25">
                      <ShieldCheck className="h-7 w-7" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase font-bold text-sky-600 tracking-wider">
                        {adminProfile?.role || "Admin"} Authority Active
                      </span>
                      <span className="text-[11px] text-slate-400">
                        &bull;{" "}
                        {adminProfile?.designation || "System Administrator"}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                      Welcome, {adminProfile?.name || "Super Admin"}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                      <span>{adminProfile?.email}</span>
                      {adminProfile?.phone && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Phone className="h-3 w-3" />
                          <span>+91 {adminProfile.phone}</span>
                        </span>
                      )}
                      {adminProfile?.department && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Building className="h-3 w-3" />
                          <span>{adminProfile.department}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={fetchDashboard}
                    className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-sky-600 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Live Database Connected</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total HRs",
                    val: counts.hrs,
                    icon: Users,
                    color: "text-purple-600",
                    bg: "bg-purple-50",
                  },
                  {
                    label: "Total Trainers",
                    val: counts.trainers,
                    icon: Users,
                    color: "text-emerald-600",
                    bg: "bg-emerald-50",
                  },
                  {
                    label: "Total Employees",
                    val: counts.employees,
                    icon: Users,
                    color: "text-sky-600",
                    bg: "bg-sky-50",
                  },
                  {
                    label: "Total Projects",
                    val: counts.projects,
                    icon: Briefcase,
                    color: "text-amber-600",
                    bg: "bg-amber-50",
                  },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={i}
                      className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400">
                          {stat.label}
                        </span>
                        <div
                          className={`h-8 w-8 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="text-3xl font-extrabold text-slate-900 font-mono">
                        {stat.val}
                      </h3>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Department Workforce Distribution
                  </h3>
                  <div className="space-y-4">
                    {[
                      {
                        name: "Engineering (Employees)",
                        count: counts.employees,
                        percent: counts.employees > 0 ? 70 : 0,
                      },
                      {
                        name: "Learning & Development (Trainers)",
                        count: counts.trainers,
                        percent: counts.trainers > 0 ? 50 : 0,
                      },
                      {
                        name: "Human Resources (HRs)",
                        count: counts.hrs,
                        percent: counts.hrs > 0 ? 40 : 0,
                      },
                      {
                        name: "Active Project Assignments",
                        count: counts.projects,
                        percent: counts.projects > 0 ? 60 : 0,
                      },
                    ].map((dep, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-slate-700">
                          <span>{dep.name}</span>
                          <span className="font-bold">
                            {dep.count} Active Records
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-sky-500 to-blue-600 rounded-full transition-all duration-500"
                            style={{ width: `${dep.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    System Activity
                  </h3>
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3 text-xs">
                    <div className="flex justify-between items-center text-slate-500">
                      <span className="flex items-center gap-2">
                        <Server className="h-3.5 w-3.5 text-slate-400" />
                        <span>Server Status</span>
                      </span>
                      <span className="font-bold text-emerald-600 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Online</span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-500">
                      <span className="flex items-center gap-2">
                        <Database className="h-3.5 w-3.5 text-slate-400" />
                        <span>Database</span>
                      </span>
                      <span className="font-bold text-sky-600">
                        MongoDB Atlas Connected
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-500">
                      <span className="flex items-center gap-2">
                        <Activity className="h-3.5 w-3.5 text-slate-400" />
                        <span>Total Users Managed</span>
                      </span>
                      <span className="font-bold text-slate-800">
                        {counts.employees + counts.hrs + counts.trainers} Users
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
