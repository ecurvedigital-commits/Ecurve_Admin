import { useEffect, useState } from "react";
import { AlertCircle, CalendarRange, Loader2, Upload } from "lucide-react";
import { getProjectOnboardingSummary } from "../service/api/projectOnboarding";
import {
  PROJECT_CATEGORIES,
  getCategoryLabel,
} from "../utils/projectCategories";
import { Link } from "react-router-dom";
import TargetDonutChart from "./TargetDonutChart";
import TargetMotivationBanner from "./TargetMotivationBanner";
import "./TargetTiles.css";

const getIndiaToday = () =>
  new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);

// Green: day's target done. Orange: partly done. Red: nothing done.
const STATUS_STYLES = {
  target_success: {
    color: "#22c55e",
    text: "Target done",
    tile: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  partial: {
    color: "#f97316",
    text: "Partly done",
    tile: "border-orange-200 bg-orange-50 text-orange-800",
  },
  target_missed: {
    color: "#ef4444",
    text: "Not done",
    tile: "border-rose-200 bg-rose-50 text-rose-800",
  },
  neutral: {
    color: "#94a3b8",
    text: "Nothing due",
    tile: "border-slate-200 bg-slate-50 text-slate-700",
  },
};

const NO_TARGET_STYLE = { ...STATUS_STYLES.neutral, text: "No target" };

// A past month has no "today", so it is judged on the whole month.
const getCategoryView = (category, date, monthlyStatus) => {
  if (!category.target) {
    return { style: NO_TARGET_STYLE, progress: "No target" };
  }
  if (date) {
    return {
      style: STATUS_STYLES[category.daily.status] || STATUS_STYLES.neutral,
      progress: `Day ${category.daily.achieved}/${category.daily.target}`,
    };
  }
  const ended = ["target_missed", "target_success"].includes(monthlyStatus);
  const status =
    category.remaining === 0
      ? "target_success"
      : !ended && category.delayed === 0
        ? "neutral"
        : category.achieved > 0
          ? "partial"
          : "target_missed";
  return {
    style: STATUS_STYLES[status],
    progress: `Month ${category.achieved}/${category.target}`,
  };
};

export const ProjectOnboardingSummaryCard = ({
  summary,
  month,
  loading = false,
  error = "",
  setTargetsPath,
}) => {
  const monthLabel = month
    ? new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Current month";
  const date = summary?.daily?.date;
  const today = getIndiaToday();
  const delayCutoff = date
    ? date === today
      ? "today, including today's pending uploads"
      : `the selected date (${date})`
    : month < today.slice(0, 7)
      ? "the end of the month"
      : "no days due yet";
  // The old backend sends no categories; the chart is still drawn, in grey.
  const outdatedServer = Boolean(summary) && !summary.categories;
  const categories = (
    summary?.categories ||
    PROJECT_CATEGORIES.map((category) => ({
      ...category,
      target: 0,
      achieved: 0,
      remaining: 0,
      delayed: 0,
    }))
  ).map((category) => ({
    ...category,
    view: getCategoryView(category, date, summary?.monthlyStatus),
  }));
  const hasTarget = categories.some((category) => category.target > 0);
  const uploads = summary?.daily?.projects || [];
  const activeClientUploads =
    summary?.categories?.find((category) => category.key === "active_client")
      ?.achieved ?? 0;
  const dailySpread = summary?.daysInMonth
    ? `${summary.daysInMonth} calendar days`
    : "all calendar days";

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-sky-100 p-2 text-sky-700">
            <CalendarRange className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Monthly Project Targets
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {monthLabel}
              {date ? ` · day ${date}` : ""}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Daily targets span {dailySpread}, including Sundays. Delay is
              the shortfall through {delayCutoff}.
            </p>
          </div>
        </div>
        {!loading && !error && summary?.delayedProjects != null && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              summary.delayedProjects > 0
                ? "bg-rose-100 text-rose-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {summary.delayedProjects > 0
              ? `${summary.delayedProjects} projects delayed`
              : "No delay"}
          </span>
        )}
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {!loading && !error && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <span className="rounded-xl bg-white p-2.5 text-emerald-700 shadow-xs">
              <Upload className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-emerald-950">
                Active Client uploads
                <span className="ml-2 text-base font-black">
                  {activeClientUploads.toLocaleString("en-IN")}
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-800">
                Counted from Active Client project uploads, not Active Clients
                page records.
              </p>
            </div>
          </div>
        )}
        {loading ? (
          <div className="flex min-h-24 items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
            Loading monthly targets...
          </div>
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
            {outdatedServer ? (
              <p
                role="alert"
                className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800"
              >
                The server is still running the old backend. Deploy the updated
                backend to see targets and colours.
              </p>
            ) : (
              !hasTarget && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800">
                  <span>
                    No targets set for {monthLabel}. Colours appear once targets
                    are saved.
                  </span>
                  {setTargetsPath && (
                    <Link
                      to={setTargetsPath}
                      className="rounded-lg bg-sky-600 px-4 py-2 font-bold text-white hover:bg-sky-700"
                    >
                      Set targets
                    </Link>
                  )}
                </div>
              )
            )}
            <TargetDonutChart
              items={categories.map((category) => ({
                key: category.key,
                label: category.label,
                value: category.target,
                color: category.view.style.color,
                detail: `${category.view.progress}${
                  category.delayed ? ` · delay ${category.delayed}` : ""
                }`,
              }))}
              centerTitle={hasTarget ? "Month done" : "Targets"}
              centerValue={
                hasTarget
                  ? `${summary.achievedProjects}/${summary.targetProjects}`
                  : "Not set"
              }
            />
            <div className="flex flex-wrap justify-center gap-4 text-[11px] font-semibold text-slate-600">
              {Object.values(STATUS_STYLES).map((style) => (
                <span key={style.text} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: style.color }}
                  />
                  {style.text}
                </span>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <article
                  key={category.key}
                  className={`target-tile rounded-2xl border p-4 ${category.view.style.tile} ${
                    category.view.style.color === STATUS_STYLES.neutral.color
                      ? ""
                      : "target-tile-due"
                  }`}
                  style={{
                    "--glow": category.view.style.color,
                    "--delay": `${index * 0.2}s`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold">{category.label}</p>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase">
                      <span
                        aria-hidden="true"
                        className="target-dot h-2 w-2 rounded-full bg-(--glow)"
                      />
                      {category.view.style.text}
                    </span>
                  </div>
                  <p className="mt-1 text-xl font-black">
                    {category.view.progress}
                  </p>
                  <p className="mt-1 text-[11px] font-medium">
                    Month {category.achieved}/{category.target} · Remaining{" "}
                    {category.remaining} · Delay {category.delayed}
                  </p>
                </article>
              ))}
            </div>
          </>
        )}

        {!loading && !error && uploads.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-bold text-slate-900">
              Uploaded on {date} ({uploads.length})
            </h3>
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
              {uploads.map((project) => (
                <li key={project._id} className="px-4 py-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">
                      {project.projectName}
                      <span className="font-medium text-slate-500">
                        {" "}
                        — {project.clientName}
                      </span>
                    </span>
                    <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700">
                      {getCategoryLabel(project.category)}
                    </span>
                  </div>
                  {project.description && (
                    <p className="mt-1 text-slate-500">{project.description}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {!loading && !error && summary?.uncategorizedProjects > 0 && (
          <p className="text-[11px] text-amber-700">
            {summary.uncategorizedProjects} project(s) this month have no
            category, so they are not counted. Edit them in Client & Project
            Directory.
          </p>
        )}
      </div>
    </section>
  );
};

const ProjectOnboardingDashboardSummary = ({ role }) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const today = getIndiaToday();
    const month = today.slice(0, 7);

    const loadSummary = async () => {
      try {
        const response = await getProjectOnboardingSummary(role, month, today);
        if (response?.success === false) {
          throw new Error(
            response.message || "Unable to load onboarding summary.",
          );
        }
        if (active) setSummary(response?.data);
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              requestError?.message ||
              "Unable to load onboarding summary.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSummary();
    return () => {
      active = false;
    };
  }, [role]);

  const today = getIndiaToday();
  return (
    <>
      {role === "admin" && <TargetMotivationBanner summary={summary} />}
      <ProjectOnboardingSummaryCard
        summary={summary}
        month={today.slice(0, 7)}
        loading={loading}
        error={error}
        setTargetsPath={
          role === "admin" ? "/project-onboarding-agenda" : undefined
        }
      />
    </>
  );
};

export default ProjectOnboardingDashboardSummary;
