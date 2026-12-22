import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save, TrendingUp } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  getProjectRevenue,
  saveProjectRevenue,
} from "../../service/api/projectRevenue";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function ProjectRevenue() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [rows, setRows] = useState([]);
  const [saved, setSaved] = useState({});
  const [draft, setDraft] = useState({});
  const [monthlyTotals, setMonthlyTotals] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const applyData = useCallback((data) => {
    const list = data?.projects || [];
    setRows(list);
    const initial = {};
    list.forEach((p) => {
      initial[p.projectId] = {
        amount: p.amount ?? "",
        note: p.note || "",
      };
    });
    setSaved(initial);
    setDraft(initial);
    setMonthlyTotals(data?.monthlyTotals || []);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getProjectRevenue(month, year);
      applyData(res?.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load project revenue");
    } finally {
      setLoading(false);
    }
  }, [month, year, applyData]);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (id, field, value) =>
    setDraft((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));

  const changedIds = useMemo(
    () =>
      rows
        .map((p) => p.projectId)
        .filter(
          (id) =>
            String(draft[id]?.amount ?? "") !== String(saved[id]?.amount ?? "") ||
            (draft[id]?.note || "") !== (saved[id]?.note || ""),
        ),
    [rows, draft, saved],
  );

  const monthTotal = rows.reduce(
    (sum, p) => sum + (Number(draft[p.projectId]?.amount) || 0),
    0,
  );
  const yearTotal = monthlyTotals.reduce((s, m) => s + m.total, 0);
  const maxMonth = Math.max(1, ...monthlyTotals.map((m) => m.total));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const entries = changedIds.map((id) => ({
        projectId: id,
        amount: draft[id].amount === "" ? null : Number(draft[id].amount),
        note: draft[id].note,
      }));
      const res = await saveProjectRevenue({ month, year, entries });
      applyData(res?.data);
      setSuccess(`Saved ${entries.length} project(s) for ${MONTHS[month - 1]} ${year}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save revenue");
    } finally {
      setSaving(false);
    }
  };

  const visibleRows = rows.filter((p) =>
    `${p.clientName} ${p.projectName}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar role="admin" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Project Revenue" role="admin" />
        <main className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8">
          <section className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-black text-slate-900">
                Project Revenue & Turnover
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Select a month and enter what each project earned.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:w-80">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Month
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-medium outline-none focus:border-sky-500"
                >
                  {MONTHS.map((label, i) => (
                    <option key={label} value={i + 1}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Year
                <input
                  type="number"
                  min="2000"
                  max="2100"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium outline-none focus:border-sky-500"
                />
              </label>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold text-slate-500">
                {MONTHS[month - 1]} {year} turnover
              </p>
              <p className="mt-2 text-2xl font-black text-emerald-600">
                {formatCurrency(monthTotal)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold text-slate-500">{year} total turnover</p>
              <p className="mt-2 text-2xl font-black text-sky-600">
                {formatCurrency(yearTotal)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold text-slate-500">Projects with amount</p>
              <p className="mt-2 text-2xl font-black text-slate-800">
                {rows.filter((p) => Number(draft[p.projectId]?.amount) > 0).length}
                <span className="text-sm font-bold text-slate-400"> / {rows.length}</span>
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-black text-slate-800">
              <TrendingUp className="h-4 w-4 text-sky-500" /> Monthly turnover {year}
            </h2>
            <div className="flex h-40 items-end gap-2">
              {monthlyTotals.map((m) => (
                <button
                  key={m.month}
                  type="button"
                  onClick={() => setMonth(m.month)}
                  title={`${MONTHS[m.month - 1]}: ${formatCurrency(m.total)}`}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
                >
                  <span className="text-[9px] font-bold text-slate-500">
                    {m.total ? formatCurrency(m.total) : ""}
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition ${
                      m.month === month ? "bg-sky-500" : "bg-sky-200 group-hover:bg-sky-300"
                    }`}
                    style={{ height: `${Math.max(2, (m.total / maxMonth) * 100)}%` }}
                  />
                  <span className="text-[10px] font-bold text-slate-600">
                    {MONTHS[m.month - 1].slice(0, 3)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {success}
            </div>
          )}

          <section className="rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client or project..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-sky-500 sm:w-72"
              />
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || changedIds.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save{changedIds.length ? ` (${changedIds.length})` : ""}
              </button>
            </div>
            {loading ? (
              <div className="flex justify-center p-10">
                <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Client</th>
                      <th className="px-5 py-3">Project</th>
                      <th className="px-5 py-3">Progress</th>
                      <th className="px-5 py-3">Amount (₹)</th>
                      <th className="px-5 py-3">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleRows.map((p) => (
                      <tr key={p.projectId} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-bold text-slate-800">{p.clientName}</td>
                        <td className="px-5 py-3 text-slate-700">{p.projectName}</td>
                        <td className="px-5 py-3 text-slate-500">{p.completionPercentage}%</td>
                        <td className="px-5 py-3">
                          <input
                            type="number"
                            min="0"
                            value={draft[p.projectId]?.amount ?? ""}
                            onChange={(e) => setField(p.projectId, "amount", e.target.value)}
                            className="w-36 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold outline-none focus:border-sky-500"
                          />
                        </td>
                        <td className="px-5 py-3">
                          <input
                            value={draft[p.projectId]?.note ?? ""}
                            onChange={(e) => setField(p.projectId, "note", e.target.value)}
                            placeholder="Optional"
                            className="w-full min-w-40 rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-sky-500"
                          />
                        </td>
                      </tr>
                    ))}
                    {visibleRows.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                          No projects found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
