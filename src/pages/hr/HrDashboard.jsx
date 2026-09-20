import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { Users, Clock, Mail, Phone, Loader2, ArrowRight } from "lucide-react";
import { getHrDashboard } from "../../service/api/hrService";

const HrDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await getHrDashboard();
        if (res?.success) {
          setData(res);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar role="hr" />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Human Resources Portal" role="hr" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {loading ? (
            <div className="py-24 flex justify-center items-center gap-2 text-slate-400 text-xs">
              <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
              <span>Loading dashboard...</span>
            </div>
          ) : !data ? (
            <div className="py-24 text-center text-slate-400 text-xs">
              Failed to load dashboard data.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-white border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-medium">
                      Total Employees
                    </span>
                    <h3 className="text-2xl font-bold text-purple-600 font-mono mt-1">
                      {data.stats?.totalEmployees ?? 0}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Registered Staff
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Users className="h-6 w-6" />
                  </div>
                </div>

                <div
                  onClick={() => navigate("/hr/leaves")}
                  className="p-5 bg-white border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-200 transition"
                >
                  <div>
                    <span className="text-xs text-slate-400 font-medium">
                      Pending Leaves
                    </span>
                    <h3 className="text-2xl font-bold text-amber-500 font-mono mt-1">
                      {data.stats?.pendingLeaves ?? 0} Requests
                    </h3>
                    <p className="text-[11px] text-amber-600 font-semibold mt-1 flex items-center gap-1">
                      Action required <ArrowRight className="h-3 w-3" />
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Clock className="h-6 w-6" />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Employees Directory
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    {data.employees?.length || 0} Total
                  </span>
                </div>

                {!data.employees || data.employees.length === 0 ? (
                  <p className="text-center text-slate-400 text-xs py-8">
                    No employees found.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.employees.map((emp) => (
                      <div
                        key={emp._id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          {emp.profilePhoto ? (
                            <img
                              src={emp.profilePhoto}
                              alt=""
                              className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-xl bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {(emp.name || "E").slice(0, 2).toUpperCase()}
                            </div>
                          )}

                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800 text-xs">
                                {emp.name}
                              </span>
                              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                                {emp.department}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {emp.designation}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {emp.email}
                          </span>
                          <span className="hidden md:flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {emp.phone}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default HrDashboard;
