import { useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Loader2,
  X,
} from "lucide-react";
import { getAdminTodayProjectTasks } from "../service/api/todayProjectTasks";

const formatTime = (value) =>
  new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

// One group per employee and project, holding what the trainer assigned and
// what the employee uploaded today. Tasks arrive newest first.
const groupTasks = (uploads, assigned) => {
  const groups = new Map();
  const getGroup = (employee, projectName, clientName) => {
    const key = `${employee._id}-${projectName.trim().toLowerCase()}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        employee,
        project: { projectName, clientName },
        tasks: [],
        assigned: [],
      });
    }
    return groups.get(key);
  };

  uploads.forEach((task) => {
    const { employeeId, clientProjectId: project } = task;
    if (!employeeId || !project) return;
    getGroup(employeeId, project.projectName, project.clientName).tasks.push(
      task,
    );
  });
  assigned.forEach((task) => {
    if (!task.employeeId) return;
    const project = task.clientProjectId;
    getGroup(
      task.employeeId,
      project?.projectName || task.projectName,
      project?.clientName || "",
    ).assigned.push(task);
  });
  return Array.from(groups.values());
};

const formatDay = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Kolkata",
  });

const Avatar = ({ employee }) => (
  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-600 text-base font-bold text-white">
    {employee.name?.charAt(0).toUpperCase()}
  </span>
);

const taskWord = (count) => `${count} task${count === 1 ? "" : "s"}`;

export const TaskModal = ({ group, onClose }) => {
  useEffect(() => {
    const handleKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="today-task-title"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <Avatar employee={group.employee} />
            <div>
              <h2
                id="today-task-title"
                className="text-base font-bold text-slate-900"
              >
                {group.employee.name}
              </h2>
              <p className="text-xs text-slate-500">
                {[group.employee.designation, group.employee.department]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            autoFocus
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-50 px-5 py-3">
          <p className="text-sm font-bold text-sky-900">
            {group.project.projectName}
            {group.project.clientName && (
              <span className="font-medium text-sky-700">
                {" "}
                — {group.project.clientName}
              </span>
            )}
          </p>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-sky-700">
            {group.assigned.length} assigned · {group.tasks.length} done today
          </span>
        </div>
        <div className="space-y-5 overflow-y-auto p-5">
        <div>
        <h3 className="mb-2 text-xs font-black uppercase tracking-wide text-violet-700">
          Task given by trainer
        </h3>
        {group.assigned.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            No open trainer task for this project.
          </p>
        ) : (
          <ul className="space-y-3">
            {group.assigned.map((task) => (
              <li
                key={task._id}
                className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {task.title}
                  </h4>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-violet-700">
                    {task.status}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                  {task.description}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-slate-500">
                  By {task.assignedBy?.name} on {formatDay(task.createdAt)}
                  {task.priority ? ` · ${task.priority} priority` : ""}
                  {task.dueDate ? ` · Due ${task.dueDate}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
        </div>
        <div>
        <h3 className="mb-2 text-xs font-black uppercase tracking-wide text-emerald-700">
          Employee&apos;s work today
        </h3>
        {group.tasks.length === 0 && (
          <p className="rounded-xl bg-orange-50 p-3 text-xs font-medium text-orange-700">
            No update uploaded today.
          </p>
        )}
        <ol className="space-y-3">
          {group.tasks.map((task, index) => (
            <li
              key={task._id}
              className="rounded-2xl border border-slate-200 p-4"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-black text-emerald-700">
                  {group.tasks.length - index}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {task.title}
                    </h3>
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <Clock className="h-3 w-3" />
                      {formatTime(task.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                    {task.description}
                  </p>
                  {task.screenshotUrl && (
                    <a
                      href={task.screenshotUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block"
                    >
                      <img
                        src={task.screenshotUrl}
                        alt={`Screenshot for ${task.title}`}
                        className="max-h-40 rounded-xl border border-slate-200"
                      />
                      <span className="mt-1 block text-[11px] font-bold text-sky-700">
                        Open screenshot
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
        </div>
        </div>
      </section>
    </div>
  );
};

export const TodayProjectTasksView = ({
  tasks,
  assigned,
  loading,
  error,
}) => {
  const [selected, setSelected] = useState(null);
  const groups = groupTasks(tasks, assigned);
  const employeeCount = new Set(
    groups.filter((g) => g.tasks.length).map((g) => g.employee._id),
  ).size;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ClipboardCheck className="h-5 w-5 text-emerald-600" />
            Today&apos;s Project Tasks
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Click a card to see the trainer's task and what the employee did today.
          </p>
        </div>
        {!loading && !error && (
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {taskWord(groups.reduce((n, g) => n + g.tasks.length, 0))} ·{" "}
            {employeeCount} employee{employeeCount === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {loading ? (
        <p className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading today&apos;s tasks...
        </p>
      ) : error ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : groups.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 py-8 text-center text-sm text-slate-500">
          No trainer task is open and no employee has added work today.
        </p>
      ) : (
        <div className="grid max-h-[28rem] gap-3 overflow-y-auto md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => (
            <button
              key={group.key}
              type="button"
              onClick={() => setSelected(group)}
              className="group rounded-2xl border border-slate-200 p-4 text-left transition hover:border-sky-400 hover:shadow-md"
            >
              <span className="flex items-center gap-3">
                <Avatar employee={group.employee} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-slate-900">
                    {group.employee.name}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {group.employee.designation || group.employee.department}
                  </span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-black ${
                    group.tasks.length
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {group.tasks.length
                    ? `${taskWord(group.tasks.length)} done`
                    : "No update"}
                </span>
              </span>
              <span className="mt-3 block rounded-xl bg-slate-50 px-3 py-2">
                <span className="block truncate text-xs font-bold text-slate-800">
                  {group.project.projectName}
                </span>
                <span className="block truncate text-[11px] text-slate-500">
                  {group.project.clientName}
                </span>
              </span>
              {group.assigned.length > 0 && (
                <span className="mt-2 block rounded-xl bg-violet-50 px-3 py-2">
                  <span className="block text-[10px] font-black uppercase text-violet-700">
                    Trainer task
                    {group.assigned.length > 1
                      ? ` (+${group.assigned.length - 1} more)`
                      : ""}
                  </span>
                  <span className="block truncate text-xs font-bold text-slate-800">
                    {group.assigned[0].title}
                  </span>
                </span>
              )}
              <span className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {group.tasks.length
                    ? `Last at ${formatTime(group.tasks[0].createdAt)}`
                    : "Nothing uploaded today"}
                </span>
                <span className="flex items-center font-bold text-sky-700">
                  View tasks
                  <ChevronRight className="h-4 w-4" />
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <TaskModal group={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
};

const TodayProjectTasks = () => {
  const [state, setState] = useState({
    tasks: [],
    assigned: [],
    loading: true,
    error: "",
  });

  useEffect(() => {
    let active = true;
    getAdminTodayProjectTasks()
      .then((response) => {
        if (active) {
          setState({
            tasks: response?.data || [],
            assigned: response?.assignedTasks || [],
            loading: false,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            tasks: [],
            assigned: [],
            loading: false,
            error:
              error.response?.status === 404
                ? "The server does not have this feature yet. Deploy the updated backend."
                : error.response?.data?.message || "Unable to load tasks.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return <TodayProjectTasksView {...state} />;
};

export default TodayProjectTasks;
