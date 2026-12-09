import { getRoleLabel } from "../utils/roleLabel";
import { Code2 } from "lucide-react";

const RADIUS = 50;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// The ring is filled in proportion to value / total.
const Ring = ({ value, total, color, track, text, label }) => {
  const share = total > 0 ? Math.min(value / total, 1) : 0;
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-36 w-36"
      role="img"
      aria-label={`${label}: ${text}`}
    >
      <circle
        cx="60"
        cy="60"
        r={RADIUS}
        fill="none"
        stroke={track}
        strokeWidth="10"
      />
      {share > 0 && (
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${share * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          transform="rotate(-90 60 60)"
        />
      )}
      <text
        x="60"
        y="70"
        textAnchor="middle"
        fontSize="28"
        fontWeight="900"
        fill="#0f172a"
      >
        {text}
      </text>
    </svg>
  );
};

const CodebaseOverview = ({ data, loading, error }) => {
  const total = data?.stats?.totalClientProjects;
  const completed = data?.stats?.completedClientProjects;
  const running = total == null || completed == null ? null : total - completed;
  const attendance = data?.attendanceOverview;
  const absent = attendance?.absentEmployees || [];
  const show = (value) => (loading ? "…" : (value ?? "—"));

  const rings = [
    {
      label: "Total Projects",
      value: total,
      of: total,
      color: "#0284c7",
      track: "#e0f2fe",
      note: "All client projects",
    },
    {
      label: "Running Projects",
      value: running,
      of: total,
      color: "#f97316",
      track: "#ffedd5",
      note: total == null ? "" : `${running} of ${total} still open`,
    },
    {
      label: "Completed Projects",
      value: completed,
      of: total,
      color: "#16a34a",
      track: "#dcfce7",
      note: total == null ? "" : `${completed} of ${total} marked 100%`,
    },
  ];

  return (
    <section aria-label="Codebase overview">
      <div className="mb-4 flex items-center gap-3">
        <span className="rounded-xl bg-sky-100 p-2 text-sky-700">
          <Code2 className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-slate-900">Codebase</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Projects and today&apos;s absent employees at a glance
          </p>
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {rings.map((ring) => (
          <article
            key={ring.label}
            className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm"
          >
            <Ring
              value={ring.value || 0}
              total={ring.of || 0}
              color={ring.color}
              track={ring.track}
              text={show(ring.value)}
              label={ring.label}
            />
            <h3 className="mt-3 text-sm font-bold text-slate-700">
              {ring.label}
            </h3>
            <p className="mt-1 text-[11px] text-slate-500">{ring.note}</p>
          </article>
        ))}

        <article className="flex flex-col items-center rounded-3xl border border-rose-200 bg-white p-5 text-center shadow-sm">
          <Ring
            value={attendance?.absentCount || 0}
            total={attendance?.totalEmployees || 0}
            color="#e11d48"
            track="#ffe4e6"
            text={show(attendance?.absentCount)}
            label="Absent today"
          />
          <h3 className="mt-3 text-sm font-bold text-slate-700">
            Absent Today
          </h3>
          {attendance && (
            <p className="mt-1 text-[11px] text-slate-500">
              {attendance.isWorkingDay === false
                ? "Non-working day"
                : `${attendance.absentCount} of ${attendance.totalEmployees} staff`}
            </p>
          )}
        </article>
      </div>

      {attendance && (attendance.isWorkingDay !== false || absent.length > 0) && (
        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            Who is absent today
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs text-rose-700">
              {absent.length}
            </span>
          </h3>
          {absent.length === 0 ? (
            <p className="text-xs font-semibold text-emerald-700">
              No one is absent today
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {absent.map((person) => (
                <li
                  key={person._id}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 p-3"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-100 text-sm font-bold text-rose-700">
                    {person.name?.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {person.name}
                    </p>
                    <span className="mt-0.5 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {getRoleLabel(person.role)}
                    </span>
                    {person.department && (
                      <p className="mt-1 truncate text-[11px] text-slate-500">
                        {person.department}
                      </p>
                    )}
                    {person.phone && (
                      <a
                        href={`tel:${person.phone}`}
                        className="block text-[11px] font-semibold text-sky-700"
                      >
                        {person.phone}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};

export default CodebaseOverview;
