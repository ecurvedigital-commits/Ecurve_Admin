import { useEffect, useState } from "react";
import { AlertCircle, Download, FileText, Loader2, Search } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { getMonthlyProjectReport } from "../service/api/projectReport";
import { getCategoryLabel } from "../utils/projectCategories";
import { downloadProjectReportPdf } from "../utils/projectReportPdf";
import { formatDay, formatTime, groupByDay } from "../utils/reportFormat";

const currentMonth = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());

const FILTERS = [
  { key: "worked", label: "With tasks", match: (p) => p.taskCount > 0 },
  { key: "idle", label: "No tasks", match: (p) => p.taskCount === 0 },
  { key: "all", label: "All projects", match: () => true },
];

const ProjectRow = ({ project, open, onToggle, onDownload, busy }) => (
  <li className="rounded-2xl border border-slate-200 bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <h3 className="text-sm font-bold text-slate-900">{project.projectName}</h3>
        <p className="text-xs text-slate-500">
          {project.clientName} · {getCategoryLabel(project.category)} ·{" "}
          {project.completionPercentage}% done
        </p>
        <p className="mt-1 text-xs text-slate-600">
          {project.employees.map((e) => e.name).join(", ") || "No employee assigned"}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            project.taskCount ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
          }`}
        >
          {project.taskCount} tasks · {project.activeDays} days
        </span>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          disabled={!project.taskCount}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
        >
          <FileText className="h-3.5 w-3.5" />
          {open ? "Hide report" : "View report"}
        </button>
        <button
          type="button"
          onClick={onDownload}
          disabled={busy || !project.taskCount}
          className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          PDF
        </button>
      </div>
    </div>

    {open && (
      <div className="space-y-4 border-t border-slate-100 bg-slate-50 p-4">
        {groupByDay(project.tasks).map(([date, tasks]) => (
          <div key={date}>
            <h4 className="mb-2 text-xs font-bold text-slate-700">
              {formatDay(date)} · {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
            </h4>
            <ul className="space-y-2">
              {tasks.map((task) => (
                <li key={task._id} className="flex flex-col gap-3 rounded-xl bg-white p-3 sm:flex-row">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{task.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {task.employeeName} at {formatTime(task.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs text-slate-700">
                      {task.description}
                    </p>
                  </div>
                  {task.screenshotUrl && (
                    <a href={task.screenshotUrl} target="_blank" rel="noreferrer" className="shrink-0">
                      <img
                        src={task.screenshotUrl}
                        alt={`Screenshot for ${task.title}`}
                        loading="lazy"
                        className="h-24 w-40 rounded-lg border border-slate-200 object-cover"
                      />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    )}
  </li>
);

const ProjectReports = ({ role }) => {
  const [month, setMonth] = useState(currentMonth);
  const [state, setState] = useState({ projects: [], loading: true, error: "" });
  const [filter, setFilter] = useState("worked");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState("");
  // The id of the project being turned into a PDF, or "all".
  const [downloading, setDownloading] = useState("");
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    let active = true;
    getMonthlyProjectReport(month)
      .then((response) => {
        if (active) setState({ projects: response?.data || [], loading: false, error: "" });
      })
      .catch((error) => {
        if (active) {
          setState({
            projects: [],
            loading: false,
            error:
              error.response?.status === 404
                ? "The server does not have this feature yet. Deploy the updated backend."
                : error.response?.data?.message || "Unable to load the report.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [month]);

  const matchFilter = FILTERS.find((item) => item.key === filter).match;
  const search = query.trim().toLowerCase();
  const visible = state.projects.filter(
    (project) =>
      matchFilter(project) &&
      [project.projectName, project.clientName, ...project.employees.map((e) => e.name)]
        .join(" ")
        .toLowerCase()
        .includes(search),
  );
  const downloadable = visible.filter((project) => project.taskCount > 0);

  const download = async (id, projects) => {
    setDownloading(id);
    setDownloadError("");
    try {
      await downloadProjectReportPdf(projects, month);
    } catch {
      setDownloadError("The PDF could not be created. Please try again.");
    } finally {
      setDownloading("");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role={role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Project Reports" role={role} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-8">
          <section className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <label className="text-xs font-bold text-slate-700">
                Report month
                <input
                  type="month"
                  value={month}
                  max={currentMonth()}
                  onChange={(event) => {
                    if (!event.target.value) return;
                    setMonth(event.target.value);
                    setOpenId("");
                    setState({ projects: [], loading: true, error: "" });
                  }}
                  className="mt-1 block rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
                />
              </label>
              <button
                type="button"
                onClick={() => download("all", downloadable)}
                disabled={Boolean(downloading) || !downloadable.length}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {downloading ? "Preparing PDF..." : `Download all (${downloadable.length}) PDF`}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap rounded-xl bg-slate-100 p-1">
                {FILTERS.map(({ key, label, match }) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      filter === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                    }`}
                  >
                    {label} ({state.projects.filter(match).length})
                  </button>
                ))}
              </div>
              <label className="flex min-w-56 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search project, client or employee"
                  aria-label="Search projects"
                  className="w-full text-xs outline-none"
                />
              </label>
            </div>
          </section>

          {(state.error || downloadError) && (
            <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {state.error || downloadError}
            </p>
          )}

          {state.loading ? (
            <p className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading report...
            </p>
          ) : visible.length === 0 ? (
            !state.error && (
              <p className="py-10 text-center text-xs text-slate-500">
                No projects found for this filter.
              </p>
            )
          ) : (
            <ul className="space-y-3">
              {visible.map((project) => (
                <ProjectRow
                  key={project._id}
                  project={project}
                  open={openId === project._id}
                  onToggle={() => setOpenId(openId === project._id ? "" : project._id)}
                  onDownload={() => download(project._id, [project])}
                  busy={Boolean(downloading)}
                />
              ))}
            </ul>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProjectReports;
