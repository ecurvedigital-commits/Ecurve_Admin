import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Pencil, Trophy, X } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  clearEmployeeOfTheMonth,
  declareEmployeeOfTheMonth,
  getBscEntries,
  saveBscScore,
} from "../../service/api/bsc";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const calcTotal = (rows) =>
  Math.round(
    rows.reduce(
      (s, r) => s + ((Number(r.weight) || 0) * (Number(r.achievement) || 0)) / 100,
      0,
    ) * 100,
  ) / 100;

const ScoreModal = ({ entry, metrics, period, onClose, onSaved }) => {
  const [rows, setRows] = useState(() =>
    metrics.map((m) => {
      const found = entry.metrics.find((x) => x.key === m.key);
      return {
        key: m.key,
        label: m.label,
        weight: found ? found.weight : 0,
        achievement: found ? found.achievement : 0,
      };
    }),
  );
  const [remarks, setRemarks] = useState(entry.remarks || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const weightSum = rows.reduce((s, r) => s + (Number(r.weight) || 0), 0);
  const update = (i, field, value) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await saveBscScore({
        employeeId: entry.employee._id,
        ...period,
        remarks,
        metrics: rows.map((r) => ({
          key: r.key,
          weight: Number(r.weight) || 0,
          achievement: Number(r.achievement) || 0,
        })),
      });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Save nahi ho paya");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-slate-900">
            {entry.employee.name} – {MONTHS[period.month - 1]} {period.year}
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_90px_110px] gap-2 text-[11px] font-bold uppercase text-slate-400">
          <span>Metric</span>
          <span>Weight (pts)</span>
          <span>Achieved %</span>
        </div>
        <div className="mt-1 space-y-2">
          {rows.map((r, i) => (
            <div key={r.key} className="grid grid-cols-[1fr_90px_110px] items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">{r.label}</span>
              <input
                type="number" min="0" max="100" step="any" value={r.weight}
                onChange={(e) => update(i, "weight", e.target.value)}
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
              />
              <input
                type="number" min="0" max="100" step="any" value={r.achievement}
                onChange={(e) => update(i, "achievement", e.target.value)}
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
              />
            </div>
          ))}
        </div>

        <textarea
          value={remarks} onChange={(e) => setRemarks(e.target.value)}
          placeholder="Remarks (optional)" rows={2}
          className="mt-3 w-full rounded-lg border border-slate-200 p-2 text-sm"
        />

        <div className="mt-3 flex items-center justify-between text-sm">
          <span className={weightSum === 100 ? "text-emerald-600" : "font-bold text-rose-600"}>
            Weights total: {weightSum} / 100
          </span>
          <span className="font-black text-slate-900">Score: {calcTotal(rows)} / 100</span>
        </div>
        {error && <p className="mt-2 rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{error}</p>}

        <button
          onClick={submit} disabled={saving || weightSum !== 100}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white disabled:opacity-50"
        >
          {saving && <Loader2 size={16} className="animate-spin" />} Save Scorecard
        </button>
      </div>
    </div>
  );
};

const AdminBsc = () => {
  const now = new Date();
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getBscEntries(period.month, period.year));
    } catch (err) {
      setMessage(err.response?.data?.message || "Load nahi ho paya");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  const entries = useMemo(
    () => [...(data?.entries || [])].sort((a, b) => b.total - a.total),
    [data],
  );

  const declare = async (employeeId) => {
    setMessage("");
    try {
      const res = await declareEmployeeOfTheMonth({ ...period, employeeId });
      setMessage(res.message);
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Declare nahi ho paya");
    }
  };

  const clear = async () => {
    await clearEmployeeOfTheMonth(period.month, period.year);
    setMessage("Award hata diya");
    load();
  };

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar role="admin" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="BSC & Employee of the Month" role="admin" />
        <main className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-8">
          <section className="flex flex-wrap items-center gap-3 rounded-3xl border border-slate-100 p-4 shadow-sm">
            <select
              value={period.month}
              onChange={(e) => setPeriod((p) => ({ ...p, month: Number(e.target.value) }))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
            <select
              value={period.year}
              onChange={(e) => setPeriod((p) => ({ ...p, year: Number(e.target.value) }))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <button
              onClick={() => declare()}
              className="ml-auto flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-white"
            >
              <Trophy size={15} /> Top scorer ko Employee of the Month banao
            </button>
            {data?.awardEmployeeId && (
              <button onClick={clear} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600">
                Award hatao
              </button>
            )}
          </section>

          {message && <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-700">{message}</p>}

          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-600" /></div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-slate-100 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e, i) => {
                    const winner = data.awardEmployeeId === String(e.employee._id);
                    return (
                      <tr key={e.employee._id} className={`border-t border-slate-100 ${winner ? "bg-amber-50" : ""}`}>
                        <td className="px-4 py-3 font-bold text-slate-400">{e.scored ? i + 1 : "-"}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {e.employee.name}
                          {winner && <Trophy size={14} className="ml-2 inline text-amber-500" />}
                        </td>
                        <td className="px-4 py-3 text-slate-500">{e.employee.designation || e.employee.role}</td>
                        <td className="px-4 py-3 font-black">
                          {e.scored ? e.total : <span className="font-normal text-slate-400">Not scored</span>}
                        </td>
                        <td className="space-x-2 px-4 py-3 text-right">
                          <button onClick={() => setEditing(e)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700">
                            <Pencil size={12} /> {e.scored ? "Edit" : "Add"}
                          </button>
                          {e.scored && !winner && (
                            <button onClick={() => declare(e.employee._id)} className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-800">
                              Make Employee of the Month
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {editing && (
        <ScoreModal
          entry={editing}
          metrics={data.metrics}
          period={period}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
};

export default AdminBsc;
