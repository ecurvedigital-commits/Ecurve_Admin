import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  PhoneCall,
  Target,
  Wallet,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  getMeetingCoordinatorActivity,
  updateMeetingCoordinatorTargets,
} from "../../service/api/meetingCoordinator";
import { adjustSalary } from "../../service/api/salary";

const TYPES = [
  { value: "email", label: "Emails", icon: Mail },
  { value: "one_to_one", label: "One-to-one messages", icon: MessageCircle },
  { value: "meeting_followup", label: "Meeting follow-ups", icon: PhoneCall },
];

const getCurrentMonth = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get("year")}-${get("month")}`;
};

const formatDate = (value) => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const statusStyle = (status) => {
  if (status === "approved") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "rejected") return "border-rose-200 bg-rose-50 text-rose-700";
  return "border-amber-200 bg-amber-50 text-amber-700";
};

const TypeStat = ({ type, totals, target }) => {
  const Icon = type.icon;
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <p className="flex items-center gap-2 text-xs font-semibold text-slate-600">
        <Icon className="h-4 w-4 text-indigo-600" />
        {type.label}
      </p>
      <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
        {totals?.count ?? 0}
        {target ? (
          <span className="text-xs font-semibold text-slate-400"> / {target} per day</span>
        ) : null}
      </p>
      <p className="mt-1 text-[11px] text-slate-500">
        {totals?.submissions ?? 0} upload{totals?.submissions === 1 ? "" : "s"} ·{" "}
        {totals?.screenshots ?? 0} screenshot{totals?.screenshots === 1 ? "" : "s"}
      </p>
    </div>
  );
};

// `role` is "admin" or "trainer"; admins can also see and set the salary.
const MeetingCoordinatorActivity = ({ role = "trainer" }) => {
  const isAdmin = role === "admin";
  const [month, setMonth] = useState(getCurrentMonth);
  const [coordinatorFilter, setCoordinatorFilter] = useState("all");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [salaryInputs, setSalaryInputs] = useState({});
  const [salarySavingId, setSalarySavingId] = useState("");
  const [salaryMessage, setSalaryMessage] = useState("");
  const [targetInputs, setTargetInputs] = useState(null);
  const [targetsSaving, setTargetsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getMeetingCoordinatorActivity({ month, role })
      .then((response) => {
        if (!active) return;
        if (!response?.success || !Array.isArray(response.coordinators)) {
          throw new Error(response?.message || "Unable to load coordinator activity.");
        }
        setReport(response);
        setErrorMessage("");
      })
      .catch((error) => {
        if (!active) return;
        setReport(null);
        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            "Unable to load coordinator activity.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, role, refreshKey]);

  const coordinators = useMemo(() => {
    const list = report?.coordinators || [];
    return coordinatorFilter === "all"
      ? list
      : list.filter((entry) => entry.coordinator._id === coordinatorFilter);
  }, [report, coordinatorFilter]);

  const startEditingTargets = () => {
    setTargetInputs(
      Object.fromEntries(
        TYPES.map((type) => [type.value, report?.targets?.[type.value] ?? ""]),
      ),
    );
  };

  const handleSaveTargets = async () => {
    try {
      setTargetsSaving(true);
      setErrorMessage("");
      setSalaryMessage("");
      const response = await updateMeetingCoordinatorTargets(
        Object.fromEntries(
          TYPES.map((type) => [
            type.value,
            String(targetInputs[type.value]).trim() === ""
              ? null
              : Number(targetInputs[type.value]),
          ]),
        ),
        { role },
      );
      if (!response?.success) {
        throw new Error(response?.message || "Failed to update targets.");
      }
      setSalaryMessage(response.message || "Targets updated.");
      setTargetInputs(null);
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || error.message || "Failed to update targets.",
      );
    } finally {
      setTargetsSaving(false);
    }
  };

  const handleSaveSalary = async (coordinatorId) => {
    const amount = Number(salaryInputs[coordinatorId]);
    if (!Number.isFinite(amount) || amount < 0 || salaryInputs[coordinatorId] === "") {
      setErrorMessage("Enter a valid salary amount.");
      return;
    }
    try {
      setSalarySavingId(coordinatorId);
      setErrorMessage("");
      setSalaryMessage("");
      const response = await adjustSalary(coordinatorId, amount);
      if (!response?.success) {
        throw new Error(response?.message || "Failed to update salary.");
      }
      setSalaryMessage(response.message || "Salary updated.");
      setSalaryInputs((current) => ({ ...current, [coordinatorId]: "" }));
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || error.message || "Failed to update salary.",
      );
    } finally {
      setSalarySavingId("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar role={role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Meeting Coordinator Activity" role={role} />
        <main className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8">
          <section className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-7">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Daily &amp; monthly work
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Emails, one-to-one messages and meeting follow-ups uploaded by
                each coordinator, with their screenshots, measured against the
                daily targets below.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="block text-[11px] font-semibold text-slate-500">Month</span>
                <input
                  type="month"
                  value={month}
                  onChange={(event) => {
                    if (!event.target.value) return;
                    setLoading(true);
                    setMonth(event.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[11px] font-semibold text-slate-500">
                  Coordinator
                </span>
                <select
                  value={coordinatorFilter}
                  onChange={(event) => setCoordinatorFilter(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="all">All coordinators</option>
                  {(report?.coordinators || []).map((entry) => (
                    <option key={entry.coordinator._id} value={entry.coordinator._id}>
                      {entry.coordinator.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Target className="h-4 w-4 text-indigo-600" />
                Daily targets
              </h3>
              {!targetInputs && (
                <button
                  type="button"
                  onClick={startEditingTargets}
                  disabled={!report}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Edit targets
                </button>
              )}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {TYPES.map((type) => {
                const Icon = type.icon;
                return (
                  <div
                    key={type.value}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <p className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <Icon className="h-4 w-4 text-indigo-600" />
                      {type.label}
                    </p>
                    {targetInputs ? (
                      <input
                        type="number"
                        min="1"
                        value={targetInputs[type.value]}
                        onChange={(event) =>
                          setTargetInputs((current) => ({
                            ...current,
                            [type.value]: event.target.value,
                          }))
                        }
                        placeholder="No target"
                        aria-label={`${type.label} daily target`}
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                    ) : (
                      <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                        {report?.targets?.[type.value] ?? "—"}
                        <span className="text-xs font-semibold text-slate-400">
                          {report?.targets?.[type.value] ? " per day" : " no target"}
                        </span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            {targetInputs && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveTargets}
                  disabled={targetsSaving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {targetsSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save targets
                </button>
                <button
                  type="button"
                  onClick={() => setTargetInputs(null)}
                  disabled={targetsSaving}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <span className="text-[11px] text-slate-500">
                  Leave a box empty for no target. Applies to all coordinators.
                </span>
              </div>
            )}
          </section>

          {(errorMessage || salaryMessage) && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-2xl border p-4 text-xs font-semibold ${
                errorMessage
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {errorMessage ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              {errorMessage || salaryMessage}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading coordinator activity...
            </div>
          ) : coordinators.length === 0 ? (
            <p className="rounded-3xl border border-slate-100 bg-white p-12 text-center text-sm text-slate-500">
              No meeting coordinators found.
            </p>
          ) : (
            coordinators.map((entry) => {
              const { coordinator, salary } = entry;
              const id = coordinator._id;
              return (
                <section
                  key={id}
                  className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:px-7">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900">{coordinator.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">{coordinator.email}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
                          {entry.totalTasks} uploads
                        </span>
                        <span className={`rounded-full border px-2.5 py-1 ${statusStyle("approved")}`}>
                          {entry.approvedTasks} approved
                        </span>
                        <span className={`rounded-full border px-2.5 py-1 ${statusStyle("pending")}`}>
                          {entry.pendingTasks} pending
                        </span>
                        <span className={`rounded-full border px-2.5 py-1 ${statusStyle("rejected")}`}>
                          {entry.rejectedTasks} rejected
                        </span>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="w-full shrink-0 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:w-72">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-700">
                          <Wallet className="h-4 w-4" />
                          Monthly salary
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-slate-900">
                          {salary?.hasSalary ? salary.formattedAmount : "Not set"}
                        </p>
                        <div className="mt-3 flex gap-2">
                          <input
                            type="number"
                            min="0"
                            value={salaryInputs[id] ?? ""}
                            onChange={(event) =>
                              setSalaryInputs((current) => ({
                                ...current,
                                [id]: event.target.value,
                              }))
                            }
                            placeholder="New salary"
                            aria-label={`New salary for ${coordinator.name}`}
                            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            disabled={salarySavingId === id}
                            onClick={() => handleSaveSalary(id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                          >
                            {salarySavingId === id && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            Set
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-5 p-5 sm:p-7">
                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Month total
                      </h4>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {TYPES.map((type) => (
                          <TypeStat
                            key={type.value}
                            type={type}
                            totals={entry.typeTotals[type.value]}
                            target={report.targets?.[type.value]}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Day by day
                      </h4>
                      {entry.days.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                          No work uploaded this month.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {entry.days.map((day) => (
                            <details
                              key={day.date}
                              className="group rounded-2xl border border-slate-200"
                            >
                              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3">
                                <span className="flex items-center gap-2 text-sm font-bold text-slate-800">
                                  <CalendarDays className="h-4 w-4 text-indigo-600" />
                                  {formatDate(day.date)}
                                </span>
                                <span className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                                  {TYPES.map((type) => {
                                    const totals = day.typeTotals[type.value];
                                    if (!totals.submissions) return null;
                                    const target = report.targets?.[type.value];
                                    return (
                                      <span
                                        key={type.value}
                                        className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700"
                                      >
                                        {type.label}: {totals.count}
                                        {target ? `/${target}` : ""}
                                      </span>
                                    );
                                  })}
                                </span>
                              </summary>
                              <div className="space-y-3 border-t border-slate-100 p-4">
                                {day.tasks.map((task) => {
                                  const type = TYPES.find((item) => item.value === task.taskType);
                                  return (
                                    <article
                                      key={task._id}
                                      className="rounded-xl bg-slate-50 p-4"
                                    >
                                      <div className="flex flex-wrap items-start justify-between gap-2">
                                        <p className="text-sm font-semibold text-slate-800">
                                          {type?.label || "Work"}
                                          {task.count ? ` · ${task.count}` : ""}
                                        </p>
                                        <span
                                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyle(task.status)}`}
                                        >
                                          {task.status}
                                        </span>
                                      </div>
                                      {task.description && (
                                        <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">
                                          {task.description}
                                        </p>
                                      )}
                                      <div className="mt-3 flex flex-wrap gap-2">
                                        {task.screenshotUrls.map((url, index) => (
                                          <a
                                            key={url}
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            title={`Screenshot ${index + 1}`}
                                            className="block h-20 w-20 overflow-hidden rounded-lg border border-slate-200 bg-white"
                                          >
                                            <img
                                              src={url}
                                              alt={`Screenshot ${index + 1}`}
                                              loading="lazy"
                                              className="h-full w-full object-cover"
                                            />
                                          </a>
                                        ))}
                                      </div>
                                      {task.reviewComment && (
                                        <p className="mt-3 text-xs text-slate-600">
                                          Review comment: {task.reviewComment}
                                        </p>
                                      )}
                                    </article>
                                  );
                                })}
                              </div>
                            </details>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </main>
      </div>
    </div>
  );
};

export default MeetingCoordinatorActivity;
