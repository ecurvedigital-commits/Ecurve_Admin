import { useEffect, useState } from "react";
import { AlertCircle, CalendarDays, Loader2, Users } from "lucide-react";
import { getAbsentToday } from "../service/api/attendance";
import { getRoleLabel } from "../utils/roleLabel";

const getAttendanceOverview = (response) => {
  const candidates = [
    response?.data?.attendanceOverview,
    response?.attendanceOverview,
    response?.data?.data?.attendanceOverview,
    response?.data?.data,
    response?.data,
    response,
  ];

  return (
    candidates.find(
      (value) =>
        value &&
        typeof value === "object" &&
        (Array.isArray(value.absentEmployees) ||
          value.absentCount != null ||
          value.isWorkingDay != null),
    ) || null
  );
};

const getEmployeeName = (employee) => {
  if (typeof employee === "string") return employee;
  return (
    employee?.name ||
    employee?.employeeName ||
    employee?.user?.name ||
    employee?.employee?.name ||
    employee?.email ||
    "Employee"
  );
};

const AbsentTodaySummary = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadAbsentToday = async () => {
      try {
        const response = await getAbsentToday();
        if (response?.success === false) {
          throw new Error(response.message || "Unable to load today's attendance.");
        }
        if (active) setOverview(getAttendanceOverview(response));
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load today's attendance.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAbsentToday();
    return () => {
      active = false;
    };
  }, []);

  const absentEmployees = Array.isArray(overview?.absentEmployees)
    ? overview.absentEmployees
    : [];
  const parsedCount = Number(overview?.absentCount);
  const absentCount = Number.isFinite(parsedCount)
    ? parsedCount
    : absentEmployees.length;

  return (
    <section
      aria-label="Today's absent staff"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-800">
              Today&apos;s Attendance
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Active staff of every role who have not punched in today
          </p>
        </div>
        {overview?.isWorkingDay != null && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
              overview.isWorkingDay
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            {overview.isWorkingDay ? "Working day" : "Non-working day"}
          </span>
        )}
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : loading ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-5 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading today&apos;s attendance...
        </div>
      ) : !overview ? (
        <p className="mt-4 rounded-xl bg-slate-50 px-4 py-5 text-xs text-slate-500">
          Attendance summary is not available.
        </p>
      ) : (
        <div className="mt-4">
          <p className="text-2xl font-black text-slate-900">
            {overview.isWorkingDay === false ? 0 : absentCount}
            <span className="ml-2 text-xs font-semibold text-slate-500">
              absent staff
            </span>
          </p>
          {overview.isWorkingDay === false ? (
            <p className="mt-2 text-xs text-slate-500">
              Today is a non-working day, so absences are not counted.
            </p>
          ) : absentEmployees.length > 0 ? (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {absentEmployees.map((employee, index) => {
                const name = getEmployeeName(employee);
                return (
                  <li
                    key={`${name}-${index}`}
                    className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5"
                  >
                    <p className="text-xs font-bold text-rose-800">{name}</p>
                    <p className="mt-0.5 break-words text-[11px] text-slate-600">
                      {[
                        getRoleLabel(employee?.role),
                        employee?.designation,
                        employee?.department,
                        employee?.phone,
                        employee?.email,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No one is absent today.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default AbsentTodaySummary;
