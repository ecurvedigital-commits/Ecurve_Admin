import { useCallback, useEffect, useState } from "react";
import { Download, Send, Trash2 } from "lucide-react";
import api from "../service/Interceptor/axios";
import { downloadPdf } from "../service/download";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Sends the month's salary slip once attendance has been checked.
const SalarySlipActions = ({ employee, month, year }) => {
  const userId = employee?._id;
  const key = `${userId}-${month}-${year}`;
  const [sent, setSent] = useState({ key: "", slip: null });
  const [list, setList] = useState({ period: "", slips: [] });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", failed: false });
  const slip = sent.key === key ? sent.slip : null;
  const period = `${MONTHS[month]} ${year}`;
  const slips = list.period === period ? list.slips : [];

  const load = useCallback(() => {
    api
      .get("/salary-slips/month", { params: { month, year }, timeout: 60000 })
      .then(({ data }) => setList({ period, slips: data.slips || [] }))
      .catch(() => setList({ period, slips: [] }));
    if (!userId) return;
    api
      .get("/salary-slips", { params: { userId, month, year }, timeout: 60000 })
      .then(({ data }) => setSent({ key, slip: data.slip }))
      .catch(() => setSent({ key, slip: null }));
  }, [userId, month, year, key, period]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async (everyone) => {
    const who = everyone ? "everyone" : employee.name;
    if (
      !window.confirm(
        `Send the ${period} salary slip to ${who}? Please correct any punch in/out times first.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setMessage({ text: "", failed: false });
    try {
      const { data } = await api.post(
        "/salary-slips/send",
        { month, year, ...(everyone ? {} : { userId }) },
        { timeout: 300000 },
      );
      const skipped = data.skipped.map((item) => item.name).join(", ");
      setMessage({
        text: `Salary slip sent to ${data.sent.length} people.${skipped ? ` Salary not set for: ${skipped}.` : ""}`,
        failed: data.sent.length === 0,
      });
      load();
    } catch (error) {
      setMessage({
        text: error.response?.data?.message || "Could not send the salary slip.",
        failed: true,
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (everyone) => {
    const who = everyone ? "EVERYONE" : employee.name;
    if (
      !window.confirm(
        `Delete the ${period} salary slip of ${who}? It will be removed from their dashboard.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setMessage({ text: "", failed: false });
    try {
      const { data } = await api.delete(
        everyone ? "/salary-slips" : `/salary-slips/${slip._id}`,
        { params: everyone ? { month, year } : {}, timeout: 60000 },
      );
      setMessage({
        text: data.deleted
          ? `${data.deleted} salary slip(s) deleted.`
          : "No salary slip had been sent for this month.",
        failed: false,
      });
      load();
    } catch (error) {
      setMessage({
        text: error.response?.data?.message || "Could not delete the salary slip.",
        failed: true,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Salary slip - {period}</h2>
          <p className="text-xs text-slate-500">
            {slip
              ? `Sent to ${employee?.name} on ${new Date(slip.sentAt).toLocaleDateString("en-IN")}. Send again after any correction.`
              : "Not sent yet."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {slip && (
            <button
              type="button"
              onClick={() =>
                downloadPdf(
                  `/salary-slips/${slip._id}/pdf`,
                  `salary-slip-${employee.name}-${slip.month}-${slip.year}.pdf`,
                ).catch((error) => setMessage({ text: error.message, failed: true }))
              }
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
          )}
          <button
            type="button"
            onClick={() => send(false)}
            disabled={busy || !userId}
            className="flex items-center gap-2 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Send salary slip
          </button>
          <button
            type="button"
            onClick={() => send(true)}
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            {busy ? "Please wait..." : "Send to everyone"}
          </button>
          {slip && (
            <button
              type="button"
              onClick={() => remove(false)}
              disabled={busy}
              className="flex items-center gap-2 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-600 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={() => remove(true)}
            disabled={busy}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 disabled:opacity-50"
          >
            Delete for everyone
          </button>
        </div>
      </div>
      {message.text && (
        <p role="status" className={`text-xs font-medium ${message.failed ? "text-rose-600" : "text-emerald-700"}`}>
          {message.text}
        </p>
      )}
      {slips.length > 0 && (
        <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                {[`Sent for ${period} (${slips.length})`, "Designation", "Net pay", ""].map((heading) => (
                  <th key={heading} className="px-3 py-2 font-bold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {slips.map((row) => (
                <tr key={row._id}>
                  <td className="px-3 py-2 font-bold">{row.name}</td>
                  <td className="px-3 py-2">{row.designation}</td>
                  <td className="px-3 py-2">₹{row.netPay.toLocaleString("en-IN")}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      aria-label={`Download salary slip of ${row.name}`}
                      onClick={() =>
                        downloadPdf(
                          `/salary-slips/${row._id}/pdf`,
                          `salary-slip-${row.name}-${row.month}-${row.year}.pdf`,
                        ).catch((error) => setMessage({ text: error.message, failed: true }))
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-sky-600"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default SalarySlipActions;
