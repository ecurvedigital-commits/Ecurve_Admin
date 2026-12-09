import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlarmClock,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RefreshCw,
  UserRound,
} from "lucide-react";
import {
  assignClientPromise,
  completeClientPromise,
  getClientPromises,
  getPromiseAssignees,
} from "../service/api/clientPromise";

const TABS = [
  { key: "attention", label: "Pending" },
  { key: "today", label: "Due today" },
  { key: "overdue", label: "Overdue" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
];

const formatDay = (value) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

const getBucket = (item, today) => {
  if (item.status === "completed") return "completed";
  const pending = item.dates.filter((d) => !item.completedDates.includes(d));
  if (pending.some((d) => d < today)) return "overdue";
  if (pending.includes(today)) return "today";
  return "upcoming";
};

const BUCKET_STYLE = {
  overdue: "border-rose-300 bg-rose-50/40 animate-pulse",
  today: "border-amber-300 bg-amber-50/40 animate-pulse",
  upcoming: "border-slate-200 bg-white",
  completed: "border-emerald-100 bg-emerald-50/30",
};

const chipStyle = (item, date, today) => {
  if (item.completedDates.includes(date)) {
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
  if (date < today) return "bg-rose-100 text-rose-700 border-rose-200";
  if (date === today) return "bg-amber-100 text-amber-800 border-amber-300";
  return "bg-slate-100 text-slate-600 border-slate-200";
};

const roleLabel = (role) =>
  role === "trainer" ? "Trainer" : role === "admin" ? "Admin" : "Employee";

/**
 * Role-aware client promise list.
 * admin   -> sees everything, can assign to self / trainers / employees
 * trainer -> sees everything, can assign to employees (or self)
 * employee-> sees only promises assigned to them
 */
const ClientPromisesBoard = ({
  role = "admin",
  title = "Client Promises",
  subtitle,
  compact = false,
}) => {
  const [items, setItems] = useState([]);
  const [today, setToday] = useState("");
  const [assignees, setAssignees] = useState([]);
  const [tab, setTab] = useState("attention");
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState("");
  const [error, setError] = useState("");

  const canAssignRole = role === "admin" || role === "trainer";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getClientPromises();
      if (response?.success === false) throw new Error(response.message);
      setItems(response?.data || []);
      setToday(response?.today || "");
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load client promises.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  useEffect(() => {
    if (!canAssignRole) return;
    getPromiseAssignees()
      .then((response) => setAssignees(response?.data || []))
      .catch(() => setAssignees([]));
  }, [canAssignRole]);

  const replaceItem = (updated) =>
    setItems((current) =>
      current.map((item) => (item._id === updated._id ? updated : item)),
    );

  const runAction = async (key, action) => {
    setBusyKey(key);
    setError("");
    try {
      const response = await action();
      if (response?.success === false) throw new Error(response.message);
      if (response?.data) replaceItem(response.data);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Action failed.",
      );
    } finally {
      setBusyKey("");
    }
  };

  const decorated = useMemo(
    () => items.map((item) => ({ ...item, bucket: getBucket(item, today) })),
    [items, today],
  );

  const counts = useMemo(() => {
    const result = { today: 0, overdue: 0, upcoming: 0, completed: 0 };
    decorated.forEach((item) => {
      result[item.bucket] += 1;
    });
    result.attention = result.today + result.overdue + result.upcoming;
    return result;
  }, [decorated]);

  const visible = decorated.filter((item) =>
    tab === "attention" ? item.bucket !== "completed" : item.bucket === tab,
  );
  const shown = compact ? visible.slice(0, 6) : visible;

  const groupedAssignees = (rows) => {
    const groups = [
      ["admin", "Myself (admin)"],
      ["trainer", "Trainers"],
      ["employee", "Employees"],
    ];
    return groups
      .map(([key, label]) => [label, rows.filter((user) => user.role === key)])
      .filter(([, list]) => list.length > 0);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              {subtitle ||
                (role === "employee"
                  ? "Promises assigned to you — fulfil them as soon as possible."
                  : "Commitments made to active clients and who owns them.")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {counts.attention > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-1 text-[10px] font-bold text-sky-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-600" />
              </span>
              {counts.attention} pending
            </span>
          )}
          {counts.overdue > 0 && (
            <span className="inline-flex animate-pulse items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-bold text-rose-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-600" />
              </span>
              {counts.overdue} overdue
            </span>
          )}
          {counts.today > 0 && (
            <span className="inline-flex animate-pulse items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-600" />
              </span>
              {counts.today} due today
            </span>
          )}
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-50 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 px-5 pt-4">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
              tab === key
                ? "bg-sky-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {label} ({counts[key] ?? 0})
          </button>
        ))}
      </div>

      <div className="space-y-3 p-5">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {loading && items.length === 0 ? (
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading promises...
          </p>
        ) : shown.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
            {role === "employee"
              ? "No promises in this list."
              : "No client promises in this list."}
          </p>
        ) : (
          shown.map((item) => {
            const rowKey = item._id;
            const nextPending = item.dates.find(
              (d) => !item.completedDates.includes(d) && d <= today,
            );
            const busy = busyKey.startsWith(rowKey);
            return (
              <article
                key={rowKey}
                className={`rounded-2xl border p-4 ${BUCKET_STYLE[item.bucket]}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-sm font-bold text-slate-900 break-words">
                      {item.promise}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {item.clientName} · {item.projectName}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.dates.map((date) => {
                        const clickable =
                          item.canComplete &&
                          busyKey !== `${rowKey}:${date}` &&
                          !busy;
                        const done = item.completedDates.includes(date);
                        return (
                          <button
                            key={date}
                            type="button"
                            disabled={!clickable}
                            title={
                              item.canComplete
                                ? done
                                  ? "Mark as not done"
                                  : "Mark this day as done"
                                : undefined
                            }
                            onClick={() =>
                              runAction(`${rowKey}:${date}`, () =>
                                completeClientPromise(item.activeClientId, item._id, {
                                  date,
                                  undo: done,
                                }),
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${chipStyle(item, date, today)} ${
                              item.canComplete ? "cursor-pointer" : "cursor-default"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : date === today ? (
                              <AlarmClock className="h-3 w-3" />
                            ) : (
                              <CalendarDays className="h-3 w-3" />
                            )}
                            {formatDay(date)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                      <UserRound className="h-3.5 w-3.5" />
                      {item.assignedTo
                        ? `${item.assignedTo.name} (${roleLabel(item.assignedTo.role)})`
                        : "Not assigned yet"}
                    </span>

                    {item.canAssign && (
                      <select
                        value={item.assignedTo?._id || ""}
                        disabled={busy}
                        onChange={(event) => {
                          if (!event.target.value) return;
                          runAction(`${rowKey}:assign`, () =>
                            assignClientPromise(
                              item.activeClientId,
                              item._id,
                              event.target.value,
                            ),
                          );
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none focus:border-sky-500 sm:w-52"
                      >
                        <option value="">
                          {item.assignedTo ? "Reassign to..." : "Assign to..."}
                        </option>
                        {groupedAssignees(assignees).map(([label, list]) => (
                          <optgroup key={label} label={label}>
                            {list.map((user) => (
                              <option key={user._id} value={user._id}>
                                {user.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    )}

                    {item.canComplete && item.status !== "completed" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(`${rowKey}:done`, () =>
                            completeClientPromise(item.activeClientId, item._id, {
                              date: nextPending || undefined,
                            }),
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {nextPending ? `Mark ${formatDay(nextPending)} done` : "Mark next day done"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
        {compact && visible.length > shown.length && (
          <p className="text-center text-[11px] font-semibold text-slate-400">
            +{visible.length - shown.length} more — open the full Client Promises page
          </p>
        )}
      </div>
    </section>
  );
};

export default ClientPromisesBoard;
