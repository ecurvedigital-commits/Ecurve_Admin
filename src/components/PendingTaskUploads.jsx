import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  UploadCloud,
} from "lucide-react";
import { getTrainerDashboard } from "../service/api/trainerService";

// Splits employees with open projects by how much they uploaded today.
const groupEmployees = (rows, absentIds) => {
  const groups = { none: [], partial: [], done: [] };
  rows.forEach((row) => {
    const projects = row.daily?.projects || [];
    if (!row.employee || projects.length === 0) return;
    const pending = projects.filter((project) => project.taskCount === 0);
    const key =
      pending.length === 0
        ? "done"
        : pending.length === projects.length
          ? "none"
          : "partial";
    groups[key].push({
      ...row.employee,
      projects,
      absent: absentIds.has(String(row.employeeId)),
    });
  });
  return groups;
};

const STYLES = {
  none: {
    title: "No task uploaded today",
    card: "border-rose-200 bg-rose-50",
    text: "text-rose-700",
    avatar: "bg-rose-600",
  },
  partial: {
    title: "Some projects still pending",
    card: "border-orange-200 bg-orange-50",
    text: "text-orange-700",
    avatar: "bg-orange-500",
  },
  done: {
    title: "Task uploaded today",
    card: "border-emerald-200 bg-emerald-50",
    text: "text-emerald-700",
    avatar: "bg-emerald-600",
  },
};

export const PendingTaskUploadsView = ({
  rows,
  absent,
  loading,
  error,
  onRefresh,
}) => {
  const absentIds = new Set(absent.map((employee) => String(employee._id)));
  const groups = groupEmployees(rows, absentIds);
  const total =
    groups.none.length + groups.partial.length + groups.done.length;

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <UploadCloud className="h-5 w-5 text-rose-600" />
          Today&apos;s Task Uploads
        </h2>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : loading ? (
        <p className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Checking today&apos;s uploads...
        </p>
      ) : total === 0 ? (
        <p className="rounded-2xl bg-slate-50 py-6 text-center text-sm text-slate-500">
          You have not assigned an open project to any employee.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ["Not uploaded", groups.none.length, "bg-rose-50 text-rose-700"],
              ["Partly", groups.partial.length, "bg-orange-50 text-orange-700"],
              ["Uploaded", groups.done.length, "bg-emerald-50 text-emerald-700"],
            ].map(([label, count, style]) => (
              <div key={label} className={`rounded-2xl p-3 ${style}`}>
                <p className="text-2xl font-black">{count}</p>
                <p className="text-xs font-bold">{label}</p>
              </div>
            ))}
          </div>

          {groups.none.length + groups.partial.length === 0 && (
            <p className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 py-5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              Everyone has uploaded today.
            </p>
          )}

          {Object.entries(STYLES).map(
            ([key, style]) =>
              groups[key].length > 0 && (
                <div key={key}>
                  <h3
                    className={`mb-2 text-xs font-black uppercase tracking-wide ${style.text}`}
                  >
                    {style.title} ({groups[key].length})
                  </h3>
                  <ul className="grid max-h-80 gap-3 overflow-y-auto md:grid-cols-2 xl:grid-cols-3">
                    {groups[key].map((employee) => (
                      <li
                        key={employee._id}
                        className={`rounded-2xl border p-4 ${style.card}`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${style.avatar}`}
                          >
                            {employee.name?.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {employee.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {employee.designation || employee.department}
                            </p>
                          </div>
                          {employee.absent && (
                            <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-bold text-white">
                              Absent
                            </span>
                          )}
                        </div>
                        <ul className="mt-3 space-y-1">
                          {employee.projects.map(
                            ({ clientProject, taskCount }) => (
                              <li
                                key={clientProject._id}
                                className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs"
                              >
                                <span className="min-w-0 truncate">
                                  <span className="font-bold text-slate-800">
                                    {clientProject.projectName}
                                  </span>
                                  <span className="text-slate-500">
                                    {" "}
                                    — {clientProject.clientName}
                                  </span>
                                </span>
                                <span
                                  className={`shrink-0 font-bold ${
                                    taskCount
                                      ? "text-emerald-700"
                                      : "text-rose-600"
                                  }`}
                                >
                                  {taskCount
                                    ? `✓ ${taskCount} task${taskCount === 1 ? "" : "s"}`
                                    : "Pending"}
                                </span>
                              </li>
                            ),
                          )}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
          )}
        </>
      )}
    </section>
  );
};

const PendingTaskUploads = () => {
  const [state, setState] = useState({
    rows: [],
    absent: [],
    loading: true,
    error: "",
  });

  const load = useCallback(async () => {
    try {
      const response = await getTrainerDashboard();
      setState({
        rows: response?.projectUploadProductivity?.employees || [],
        absent: response?.attendanceOverview?.absentEmployees || [],
        loading: false,
        error: "",
      });
    } catch (error) {
      setState({
        rows: [],
        absent: [],
        loading: false,
        error: error.response?.data?.message || "Unable to load task uploads.",
      });
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const handleRefresh = () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    load();
  };

  return <PendingTaskUploadsView {...state} onRefresh={handleRefresh} />;
};

export default PendingTaskUploads;
