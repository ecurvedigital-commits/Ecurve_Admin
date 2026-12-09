import { useEffect, useState } from "react";
import {
  AlertCircle,
  FolderGit2,
  Loader2,
  Search,
} from "lucide-react";
import { getAdminProjectStatus } from "../service/api/projectStatus";
import { getCategoryLabel } from "../utils/projectCategories";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const matches = (project, query) =>
  [
    project.projectName,
    project.clientName,
    getCategoryLabel(project.category),
    ...project.employees.map((employee) => employee.name),
  ]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());

const ProjectCard = ({ project }) => {
  const done = project.completionPercentage >= 100;
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-slate-900">
            {project.projectName}
          </h3>
          <p className="truncate text-xs text-slate-500">{project.clientName}</p>
        </div>
        <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700">
          {getCategoryLabel(project.category)}
        </span>
      </div>
      {project.description && (
        <p className="text-xs text-slate-500">{project.description}</p>
      )}
      <div>
        <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
          <span>
            {done
              ? `Completed on ${formatDate(project.completedAt)}`
              : `Started ${formatDate(project.createdAt)}`}
          </span>
          <span>{project.completionPercentage}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${done ? "bg-emerald-500" : "bg-orange-500"}`}
            style={{ width: `${project.completionPercentage}%` }}
          />
        </div>
      </div>
      <div className="border-t border-slate-100 pt-3">
        {project.employees.length === 0 ? (
          <p className="text-[11px] font-semibold text-rose-600">
            No employee assigned
          </p>
        ) : (
          <ul className="space-y-2">
            {project.employees.map((employee) => (
              <li key={employee._id} className="flex items-center gap-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  {employee.name?.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800">
                    {employee.name}
                  </p>
                  <p className="break-words text-[11px] text-slate-500">
                    {[
                      employee.designation,
                      employee.department,
                      employee.phone,
                      employee.email,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
};

export const ProjectStatusView = ({ projects, loading, error }) => {
  const [tab, setTab] = useState("assigned");
  const [query, setQuery] = useState("");
  const running = projects.filter((p) => p.completionPercentage < 100);
  const completed = projects.filter((p) => p.completionPercentage >= 100);
  const filters = [
    {
      key: "assigned",
      label: "Assigned",
      projects: running.filter((p) => p.employees.length > 0),
    },
    {
      key: "unassigned",
      label: "Not Assigned",
      projects: running.filter((p) => p.employees.length === 0),
    },
    { key: "completed", label: "Completed", projects: completed },
  ];
  const selected = filters.find((filter) => filter.key === tab);
  const visible = selected.projects.filter((project) =>
    matches(project, query),
  );
  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <FolderGit2 className="h-4 w-4 text-sky-600" />
          Project Status
        </h2>
        <div className="flex flex-wrap rounded-xl bg-slate-100 p-1">
          {filters.map(({ key, label, projects: list }) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                tab === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              {label}
              {!loading && !error && ` (${list.length})`}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <p className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading projects...
        </p>
      ) : error ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : (
        <>
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search project, client, category or employee"
              aria-label="Search projects"
              className="w-full text-xs outline-none"
            />
          </label>
          {visible.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No {selected.label.toLowerCase()} projects found.
            </p>
          ) : (
            <div className="grid max-h-[36rem] gap-3 overflow-y-auto md:grid-cols-2 xl:grid-cols-3">
              {visible.map((project) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};

const ProjectStatusBoard = () => {
  const [state, setState] = useState({
    projects: [],
    loading: true,
    error: "",
  });

  useEffect(() => {
    let active = true;
    getAdminProjectStatus()
      .then((response) => {
        if (active) {
          setState({
            projects: response?.data || [],
            loading: false,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            projects: [],
            loading: false,
            error:
              error.response?.status === 404
                ? "The server does not have this feature yet. Deploy the updated backend."
                : error.response?.data?.message || "Unable to load projects.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return <ProjectStatusView {...state} />;
};

export default ProjectStatusBoard;
