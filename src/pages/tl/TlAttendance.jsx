import { useCallback, useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  AlertCircle,
  Calendar,
  Clock,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Save,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import {
  getAttendanceRecords,
  getTrainerAttendanceEmployees,
  saveTrainerAttendance,
} from "../../service/api/attendance";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const getIndiaDate = () =>
  new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);

const getEmployeeRows = (response) => {
  const rows = [
    response?.employees,
    response?.data?.employees,
    response?.data,
  ].find(Array.isArray);
  const trainer = response?.trainer || response?.data?.trainer;
  const people = [...(rows || [])];
  if (trainer) people.push(trainer);

  const uniquePeople = new Map();
  people.forEach((person) => {
    const employee = person?.user || person?.employee || person;
    const id = employee?._id || employee?.id;
    if (id) {
      uniquePeople.set(
        String(id),
        person?.isSelf && !employee.isSelf
          ? { ...employee, isSelf: true }
          : employee,
      );
    }
  });
  return Array.from(uniquePeople.values());
};

const getAttendanceRows = (response) => {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.records)) return response.records;
  if (Array.isArray(response?.data?.records)) return response.data.records;
  return [];
};

const getUser = (record) =>
  record?.userId && typeof record.userId === "object" ? record.userId : {};

// HH:mm in India time, for a time input.
const toTimeInput = (timestamp) => {
  if (!timestamp) return "";
  const parsed = new Date(timestamp);
  return Number.isNaN(parsed.getTime())
    ? ""
    : new Date(parsed.getTime() + 330 * 60 * 1000).toISOString().slice(11, 16);
};

const getRecordStatus = (record) => {
  if (record.recordType === "leave") return "On leave";
  if (record.attendanceStatus === "absent") return "Absent";
  if (record.punchOutTime || record.punchOutFormattedTime) return "punched-out";
  if (record.punchInTime || record.time) return "punched-in";
  return record.attendanceStatus === "present" ? "Present" : "Not punched in";
};

const formatTime = (timestamp, fallback = "--") => {
  if (!timestamp) return fallback;
  if (
    typeof timestamp === "string" &&
    !/^\d{4}-\d{2}-\d{2}[T ]/.test(timestamp)
  ) {
    return timestamp;
  }
  const parsed = new Date(timestamp);
  return Number.isNaN(parsed.getTime())
    ? fallback
    : parsed.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
};

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("admin_user") || "{}");
  } catch {
    return {};
  }
};

const TlAttendance = () => {
  const currentUser = getCurrentUser();
  const isTrainer = ["trainer", "tl"].includes(
    String(currentUser.role || "")
      .toLowerCase()
      .replace(/[\s_-]/g, ""),
  );
  const [employees, setEmployees] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedDate, setSelectedDate] = useState(getIndiaDate);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loading, setLoading] = useState(true);
  const [savingCorrection, setSavingCorrection] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [correctionRecord, setCorrectionRecord] = useState(null);
  const [correctionForm, setCorrectionForm] = useState({
    attendanceStatus: "present",
    punchInTime: "",
    punchOutTime: "",
  });

  useEffect(() => {
    let active = true;

    const fetchEmployees = async () => {
      try {
        const response = await getTrainerAttendanceEmployees();
        if (response?.success === false) {
          throw new Error(
            response.message || "Unable to load attendance employees.",
          );
        }
        if (active) {
          setEmployees(getEmployeeRows(response));
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              requestError?.message ||
              "Unable to load attendance employees.",
          );
        }
      } finally {
        if (active) setLoadingEmployees(false);
      }
    };

    fetchEmployees();
    return () => {
      active = false;
    };
  }, []);

  const fetchRecords = useCallback(async () => {
    if (!selectedDate) return;
    const [year, monthNumber, day] = selectedDate.split("-");
    const month = MONTHS[Number(monthNumber) - 1];
    if (!year || !month || !day) {
      setError("Select a valid attendance date.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const params = {
        view: "daily",
        date: String(Number(day)),
        month,
        year,
      };
      if (selectedUserId) params.userId = selectedUserId;

      const response = await getAttendanceRecords(params);
      if (response?.success === false) {
        throw new Error(response.message || "Unable to load attendance records.");
      }
      setAttendanceLogs(getAttendanceRows(response));
    } catch (requestError) {
      setAttendanceLogs([]);
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load attendance records.",
      );
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedUserId]);

  useEffect(() => {
    Promise.resolve().then(fetchRecords);
  }, [fetchRecords]);

  const handleOpenCorrection = (record) => {
    setCorrectionRecord(record);
    setCorrectionForm({
      attendanceStatus:
        record.attendanceStatus === "absent" ? "absent" : "present",
      punchInTime: toTimeInput(record.punchInTime),
      punchOutTime: toTimeInput(record.punchOutTime),
    });
    setError("");
    setSuccess("");
  };

  const handleCorrectionSubmit = async (event) => {
    event.preventDefault();
    const { attendanceStatus, punchInTime, punchOutTime } = correctionForm;
    const userId = String(getUser(correctionRecord)._id || "");
    if (!userId) return;
    if (attendanceStatus === "present" && punchOutTime) {
      if (!punchInTime || punchOutTime < punchInTime) {
        setError("Punch-out needs an earlier punch-in time.");
        return;
      }
    }

    const correction = { userId, date: selectedDate, attendanceStatus };
    // Send only the times that changed, so selfies and seconds are kept.
    if (attendanceStatus === "present") {
      Object.entries({ punchInTime, punchOutTime }).forEach(([key, value]) => {
        if (value !== toTimeInput(correctionRecord[key])) {
          correction[key] = value
            ? `${selectedDate}T${value}:00+05:30`
            : null;
        }
      });
    }

    setSavingCorrection(true);
    setError("");
    setSuccess("");
    try {
      const response = await saveTrainerAttendance(correction);
      if (response?.success === false) {
        throw new Error(response.message || "Unable to save attendance.");
      }
      setCorrectionRecord(null);
      setSuccess(response?.message || "Attendance saved.");
      await fetchRecords();
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to save attendance.",
      );
    } finally {
      setSavingCorrection(false);
    }
  };

  // One row per staff member, including those with no record for the date.
  const recordsByUser = new Map(
    attendanceLogs.map((record) => [String(getUser(record)._id), record]),
  );
  const rows = isTrainer
    ? employees
        .filter((person) => {
          const id = String(person._id);
          if (selectedUserId) return id === selectedUserId;
          return person.isActive !== false || recordsByUser.has(id);
        })
        .map((person) => {
          const record = recordsByUser.get(String(person._id)) || {
            _id: `missing-${person._id}`,
          };
          return {
            ...record,
            userId: person,
            status: getRecordStatus(record),
          };
        })
    : attendanceLogs.map((record) => ({
        ...record,
        status: getRecordStatus(record),
      }));

  const filteredLogs = rows.filter((log) => {
    const user = getUser(log);
    const query = searchTerm.toLowerCase();
    const matchesSearch = [
      user.name,
      user.designation,
      user.department,
      user.email,
    ].some((value) => String(value || "").toLowerCase().includes(query));
    const matchesStatus =
      filterStatus === "all" || log.status.toLowerCase() === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const punchedInCount = rows.filter((r) => r.status === "punched-in").length;
  const punchedOutCount = rows.filter((r) => r.status === "punched-out").length;

  const selectedEmployee = employees.find(
    (employee) =>
      String(employee._id || employee.id || "") === selectedUserId,
  );

  const getStatusBadge = (status = "") => {
    const normalized = status.toLowerCase();
    if (normalized.includes("punched-in") || normalized === "present") {
      return "bg-emerald-50 text-emerald-600 border-emerald-100";
    }
    if (normalized.includes("late")) {
      return "bg-amber-50 text-amber-600 border-amber-100";
    }
    if (normalized.includes("punched-out")) {
      return "bg-sky-50 text-sky-600 border-sky-100";
    }
    return "bg-rose-50 text-rose-600 border-rose-100";
  };

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar role="trainer" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title="Team Attendance"
          role={isTrainer ? "trainer" : "admin"}
        />
        <main className="flex-1 space-y-6 overflow-y-auto p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              <div>
                <span className="text-xs font-medium text-slate-400">
                  Currently Punched In
                </span>
                <h3 className="mt-1 font-mono text-2xl font-bold text-emerald-600">
                  {punchedInCount}
                </h3>
                <p className="mt-1 text-[11px] text-slate-400">Active at work</p>
              </div>
              <UserCheck className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="flex items-center justify-between rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              <div>
                <span className="text-xs font-medium text-slate-400">
                  Punched Out
                </span>
                <h3 className="mt-1 font-mono text-2xl font-bold text-sky-600">
                  {punchedOutCount}
                </h3>
                <p className="mt-1 text-[11px] text-slate-400">Shift completed</p>
              </div>
              <Clock className="h-6 w-6 text-sky-600" />
            </div>
            <div className="flex items-center justify-between rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              <div>
                <span className="text-xs font-medium text-slate-400">
                  Staff Listed
                </span>
                <h3 className="mt-1 font-mono text-2xl font-bold text-slate-900">
                  {rows.length}
                </h3>
                <p className="mt-1 text-[11px] text-slate-400">
                  For {selectedDate}
                </p>
              </div>
              <UserX className="h-6 w-6 text-slate-600" />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-700">
              {success}
            </div>
          )}

          <section className="space-y-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                <span>Employee / trainer</span>
                <select
                  value={selectedUserId}
                  onChange={(event) => setSelectedUserId(event.target.value)}
                  disabled={loadingEmployees}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-emerald-500 disabled:opacity-60"
                >
                  <option value="">All staff</option>
                  {employees.map((employee) => {
                    const id = String(employee._id || employee.id || "");
                    return (
                      <option key={id} value={id}>
                        {employee.name || employee.email}
                        {employee.isSelf ? " (You)" : ""}
                      </option>
                    );
                  })}
                </select>
                {selectedEmployee && (
                  <span className="block text-[10px] font-normal text-slate-400">
                    {selectedEmployee.email || selectedEmployee.designation}
                  </span>
                )}
              </label>

              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                <span>Attendance date</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-emerald-500"
                />
              </label>

              <button
                type="button"
                onClick={fetchRecords}
                disabled={loading || !selectedDate}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Refresh
              </button>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                {[
                  { label: "All Logs", value: "all" },
                  { label: "Punched In", value: "punched-in" },
                  { label: "Punched Out", value: "punched-out" },
                  { label: "Not Punched In", value: "not punched in" },
                ].map((status) => (
                  <button
                    key={status.value}
                    type="button"
                    onClick={() => setFilterStatus(status.value)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      filterStatus === status.value
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name, designation, dept..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs outline-none focus:border-emerald-500 sm:w-72"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                  Loading attendance records...
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400">
                  No attendance records found for this selection.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 pr-4 font-semibold">Employee</th>
                      <th className="py-3 pr-4 font-semibold">Department</th>
                      <th className="py-3 pr-4 font-semibold">Punch In</th>
                      <th className="py-3 pr-4 font-semibold">In Selfie</th>
                      <th className="py-3 pr-4 font-semibold">Punch Out</th>
                      <th className="py-3 pr-4 font-semibold">Out Selfie</th>
                      <th className="py-3 pr-4 font-semibold">Date</th>
                      <th className="py-3 pr-4 font-semibold">Hours</th>
                      <th className="py-3 pr-4 text-right font-semibold">Status</th>
                      <th className="py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLogs.map((record) => {
                      const user = getUser(record);
                      const displayUser =
                        user.name || user.email ? user : selectedEmployee || user;
                      const status = record.status || "unknown";
                      const isCurrentTrainer =
                        user.isSelf ||
                        String(user._id || user.id || "") ===
                          String(currentUser._id || currentUser.id || "");
                      const punchInSelfie =
                        record.punchInImage ||
                        record.punchInSelfie ||
                        record.punchInImageUrl;
                      const punchOutSelfie =
                        record.punchOutImage ||
                        record.punchOutSelfie ||
                        record.punchOutImageUrl;
                      const date = record.fullDateString || selectedDate;
                      return (
                        <tr
                          key={record._id}
                          className="transition-colors hover:bg-slate-50/60"
                        >
                          <td className="py-3.5 pr-4">
                            <p className="font-bold text-slate-800">
                              {displayUser.name || "Employee"}
                              {isCurrentTrainer ? " (You)" : ""}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {displayUser.designation ||
                                displayUser.email ||
                                "Staff"}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4 text-slate-600">
                            {displayUser.department || "—"}
                          </td>
                          <td className="py-3.5 pr-4 font-mono font-semibold text-slate-700">
                            {formatTime(record.punchInTime, record.time || "--")}
                          </td>
                          <td className="py-3.5 pr-4">
                            {punchInSelfie ? (
                              <a
                                href={punchInSelfie}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="View punch-in selfie"
                              >
                                <img
                                  src={punchInSelfie}
                                  alt="Punch-in selfie"
                                  className="h-9 w-9 rounded-lg border border-slate-200 object-cover"
                                />
                              </a>
                            ) : (
                              "--"
                            )}
                          </td>
                          <td className="py-3.5 pr-4 font-mono font-semibold text-slate-700">
                            {formatTime(
                              record.punchOutTime,
                              record.punchOutFormattedTime || "--",
                            )}
                          </td>
                          <td className="py-3.5 pr-4">
                            {punchOutSelfie ? (
                              <a
                                href={punchOutSelfie}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="View punch-out selfie"
                              >
                                <img
                                  src={punchOutSelfie}
                                  alt="Punch-out selfie"
                                  className="h-9 w-9 rounded-lg border border-slate-200 object-cover"
                                />
                              </a>
                            ) : (
                              "--"
                            )}
                          </td>
                          <td className="py-3.5 pr-4 whitespace-nowrap text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {date}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 font-mono font-bold text-slate-700">
                            {record.totalHours || "--"}
                          </td>
                          <td className="py-3.5 pr-4 text-right">
                            <span
                              className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase ${getStatusBadge(
                                status,
                              )}`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            {isTrainer && (
                              <button
                                type="button"
                                onClick={() => handleOpenCorrection(record)}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 px-2.5 py-1.5 text-[10px] font-bold text-amber-700 hover:bg-amber-50"
                              >
                                <Pencil className="h-3 w-3" />
                                Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </main>
      </div>

      {correctionRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleCorrectionSubmit}
            className="w-full max-w-lg space-y-5 rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Edit attendance
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {getUser(correctionRecord).name ||
                    selectedEmployee?.name ||
                    "Attendance record"}{" "}
                  ·{" "}
                  {selectedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCorrectionRecord(null)}
                disabled={savingCorrection}
                aria-label="Close correction dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700"
              >
                {error}
              </p>
            )}

            <label className="block space-y-1.5 text-xs font-bold text-slate-700">
              Attendance
              <select
                value={correctionForm.attendanceStatus}
                onChange={(event) =>
                  setCorrectionForm((current) => ({
                    ...current,
                    attendanceStatus: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-emerald-500"
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </label>

            {correctionForm.attendanceStatus === "present" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-slate-700">
                  Punch in (optional)
                  <input
                    type="time"
                    value={correctionForm.punchInTime}
                    onChange={(event) =>
                      setCorrectionForm((current) => ({
                        ...current,
                        punchInTime: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium outline-none focus:border-emerald-500"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-bold text-slate-700">
                  Punch out (optional)
                  <input
                    type="time"
                    value={correctionForm.punchOutTime}
                    onChange={(event) =>
                      setCorrectionForm((current) => ({
                        ...current,
                        punchOutTime: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium outline-none focus:border-emerald-500"
                  />
                </label>
              </div>
            ) : (
              <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                Marking absent removes this day&apos;s punch times and selfies.
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCorrectionRecord(null)}
                disabled={savingCorrection}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingCorrection}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingCorrection ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save attendance
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TlAttendance;
