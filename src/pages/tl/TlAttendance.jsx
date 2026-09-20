import { useState, useEffect, useCallback } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  Search,
  Clock,
  UserCheck,
  UserX,
  Loader2,
  Calendar,
} from "lucide-react";
import { getAttendanceRecords } from "../../service/api/attendance";

const TlAttendance = () => {
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus !== "all") {
        params.status = filterStatus;
      }

      const res = await getAttendanceRecords(params);
      if (res?.success && Array.isArray(res?.data)) {
        setAttendanceLogs(res.data);
      } else {
        setAttendanceLogs([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const filteredLogs = attendanceLogs.filter((log) => {
    const user = log.userId || {};
    const name = user.name || "";
    const designation = user.designation || "";
    const department = user.department || "";

    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      department.toLowerCase().includes(searchTerm.toLowerCase());

    const statusMatch =
      filterStatus === "all"
        ? true
        : (log.status || "").toLowerCase().includes(filterStatus.toLowerCase());

    return matchesSearch && statusMatch;
  });

  const getStatusBadge = (status = "") => {
    const st = status.toLowerCase();
    if (st.includes("punched-in") || st === "present") {
      return "bg-emerald-50 text-emerald-600 border-emerald-100";
    }
    if (st.includes("late")) {
      return "bg-amber-50 text-amber-600 border-amber-100";
    }
    if (st.includes("punched-out")) {
      return "bg-sky-50 text-sky-600 border-sky-100";
    }
    return "bg-rose-50 text-rose-600 border-rose-100";
  };

  const formatPunchTime = (log) => {
    if (log.time) return log.time;
    if (log.punchInTime) {
      const d = new Date(log.punchInTime);
      return d.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    }
    return "--";
  };

  const punchedInCount = attendanceLogs.filter((a) =>
    (a.status || "").toLowerCase().includes("punched-in"),
  ).length;

  const punchedOutCount = attendanceLogs.filter((a) =>
    (a.status || "").toLowerCase().includes("punched-out"),
  ).length;

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar role="trainer" />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Team Attendance Monitoring" role="trainer" />

        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {/* Top Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-white border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-medium">
                  Currently Punched In
                </span>
                <h3 className="text-2xl font-bold text-emerald-600 font-mono mt-1">
                  {punchedInCount}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Active at work
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheck className="h-6 w-6" />
              </div>
            </div>

            <div className="p-5 bg-white border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-medium">
                  Punched Out
                </span>
                <h3 className="text-2xl font-bold text-sky-600 font-mono mt-1">
                  {punchedOutCount}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Shift completed
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Clock className="h-6 w-6" />
              </div>
            </div>

            <div className="p-5 bg-white border border-slate-100 rounded-3xl shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-medium">
                  Total Logs Today
                </span>
                <h3 className="text-2xl font-bold text-slate-900 font-mono mt-1">
                  {attendanceLogs.length}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Recorded activities
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-slate-50 text-slate-600 flex items-center justify-center">
                <UserX className="h-6 w-6" />
              </div>
            </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {[
                { label: "All Logs", val: "all" },
                { label: "Punched In", val: "punched-in" },
                { label: "Punched Out", val: "punched-out" },
              ].map((st) => (
                <button
                  key={st.val}
                  onClick={() => setFilterStatus(st.val)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    filterStatus === st.val
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, designation, dept..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500 w-full sm:w-72"
              />
            </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm overflow-x-auto">
            {loading ? (
              <div className="py-16 flex justify-center items-center gap-2 text-slate-400 text-xs">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                <span>Loading attendance logs...</span>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs">
                No attendance logs found for today.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[11px] uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Employee</th>
                    <th className="pb-3 font-semibold">Department</th>
                    <th className="pb-3 font-semibold">Punch In Time</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => {
                    const user = log.userId || {};
                    const name = user.name || "Employee";
                    const designation = user.designation || "Staff";
                    const department = user.department || "General";
                    const photo = user.profilePhoto;
                    const time = formatPunchTime(log);
                    const date =
                      log.fullDateString ||
                      `${log.day}, ${log.month} ${log.date}`;
                    const status = log.status || "punched-in";

                    return (
                      <tr key={log._id} className="hover:bg-slate-50/50">
                        <td className="py-3.5">
                          <div className="flex items-center gap-3">
                            {photo ? (
                              <img
                                src={photo}
                                alt={name}
                                className="h-9 w-9 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                                {name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-800 text-xs">
                                {name}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {designation}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5">
                          <span className="text-[11px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            {department}
                          </span>
                        </td>

                        <td className="py-3.5 font-mono text-slate-700 font-semibold">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>{time}</span>
                          </div>
                        </td>

                        <td className="py-3.5 text-slate-500 text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            <span>{date}</span>
                          </div>
                        </td>

                        <td className="py-3.5 text-right">
                          <span
                            className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg border ${getStatusBadge(
                              status,
                            )}`}
                          >
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default TlAttendance;
