import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import ConfirmModal from "../../components/ConfirmModal";
import {
  addActiveClientPromise,
  deleteActiveClientPromise,
  getActiveClientPromises,
  updateActiveClientPromise,
} from "../../service/api/activeClient";
import { getClientProjects } from "../../service/api/clientProject";
import { getPromiseAssignees } from "../../service/api/clientPromise";
import ClientPromisesBoard from "../../components/ClientPromisesBoard";

const getRows = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.clients)) return response.data.clients;
  if (Array.isArray(response?.clients)) return response.clients;
  return [];
};

const getClientId = (client) => client?._id || client?.id;
const getPromiseId = (promise) => promise?._id || promise?.id;

const getPromiseRows = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.promises)) return response.data.promises;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.promises)) return response.promises;
  return [];
};

const getPromiseText = (promise) => {
  if (typeof promise === "string") return promise;
  return promise?.promise || promise?.title || promise?.description || "Promise";
};

const isValidDateOnly = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getPromiseDates = (promise) =>
  Array.isArray(promise?.dates) && promise.dates.length > 0
    ? promise.dates
    : promise?.lastDate
      ? [String(promise.lastDate).slice(0, 10)]
      : [];

const addDays = (value, days) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

// Picks one day, or a consecutive range ("3-4-5"), and shows the chosen days as chips.
const DatesEditor = ({ dates, onChange }) => {
  const [single, setSingle] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");

  const addDates = (list) => {
    if (list.length === 0) return;
    onChange([...new Set([...dates, ...list])].sort());
  };

  const handleAdd = () => {
    if (!isValidDateOnly(single)) return;
    if (rangeEnd) {
      if (!isValidDateOnly(rangeEnd) || rangeEnd < single) return;
      const list = [];
      for (let day = single, guard = 0; day <= rangeEnd && guard < 62; guard += 1) {
        list.push(day);
        day = addDays(day, 1);
      }
      addDates(list);
    } else {
      addDates([single]);
    }
    setSingle("");
    setRangeEnd("");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="block flex-1 space-y-1">
          <span className="text-[11px] font-semibold text-slate-600">Date</span>
          <input
            type="date"
            value={single}
            onChange={(event) => setSingle(event.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-sky-500"
          />
        </label>
        <label className="block flex-1 space-y-1">
          <span className="text-[11px] font-semibold text-slate-600">
            Till date (optional, for consecutive days)
          </span>
          <input
            type="date"
            value={rangeEnd}
            min={single || undefined}
            onChange={(event) => setRangeEnd(event.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-sky-500"
          />
        </label>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!single}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-[11px] font-bold text-white hover:bg-slate-900 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {dates.length === 0 ? (
          <span className="text-[11px] text-slate-400">No dates added yet.</span>
        ) : (
          dates.map((date) => (
            <span
              key={date}
              className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-1 text-[11px] font-bold text-sky-800"
            >
              {formatDate(date)}
              <button
                type="button"
                aria-label={`Remove ${date}`}
                onClick={() => onChange(dates.filter((item) => item !== date))}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const AdminClientPromises = () => {
  const [clientProjects, setClientProjects] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [promises, setPromises] = useState([]);
  const [draft, setDraft] = useState({ promise: "", dates: [], assigneeId: "" });
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingPromises, setLoadingPromises] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingPromise, setEditingPromise] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedClient = clientProjects.find(
    (client) => getClientId(client) === selectedClientId,
  );

  const loadClientProjects = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const response = await getClientProjects();
      if (response?.success === false) {
        throw new Error(response.message || "Unable to load active clients.");
      }
      setClientProjects(getRows(response));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load active clients."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => loadClientProjects());
    getPromiseAssignees()
      .then((response) => setAssignees(response?.data || []))
      .catch(() => setAssignees([]));
  }, [loadClientProjects]);

  const loadClientPromises = async (clientId) => {
    setLoadingPromises(true);
    setError("");
    try {
      const response = await getActiveClientPromises(clientId);
      if (response?.success === false) {
        throw new Error(response.message || "Unable to load client promises.");
      }
      setPromises(getPromiseRows(response));
    } catch (requestError) {
      // A client with no promise record yet is simply an empty list, not an error.
      if (requestError?.response?.status === 404) {
        setPromises([]);
      } else {
        setError(getErrorMessage(requestError, "Unable to load client promises."));
      }
    } finally {
      setLoadingPromises(false);
    }
  };

  const handleClientChange = (event) => {
    const clientId = event.target.value;
    setSelectedClientId(clientId);
    setPromises([]);
    setEditingPromise(null);
    setError("");
    setSuccess("");
    setDraft((current) => ({ ...current, promise: "", dates: [] }));
    if (clientId) loadClientPromises(clientId);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const promise = draft.promise.trim();
    if (!selectedClientId) {
      setError("Select an active client first.");
      return;
    }
    if (!promise) {
      setError("Enter the promise details before saving.");
      return;
    }
    if (draft.dates.length === 0) {
      setError("Add at least one date for this promise.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await addActiveClientPromise(
        selectedClientId,
        promise,
        draft.dates,
        draft.assigneeId || undefined,
      );
      if (response?.success === false) {
        throw new Error(response.message || "Unable to create this promise.");
      }
      setSuccess(response?.message || "Promise created.");
      setDraft({ promise: "", dates: [], assigneeId: "" });
      await loadClientPromises(selectedClientId);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create this promise."));
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (item) => {
    setEditingPromise({
      id: getPromiseId(item),
      activeClientId: item?.activeClientId || selectedClientId,
      originalText: getPromiseText(item),
      originalDates: getPromiseDates(item),
      text: getPromiseText(item),
      dates: getPromiseDates(item),
    });
    setError("");
    setSuccess("");
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!editingPromise?.id) return;

    const text = editingPromise.text.trim();
    if (!text) {
      setError("Promise text cannot be empty.");
      return;
    }
    const updates = {};
    if (text !== editingPromise.originalText) updates.promise = text;
    if (editingPromise.dates.join() !== editingPromise.originalDates.join()) {
      if (editingPromise.dates.length === 0) {
        setError("A promise needs at least one date.");
        return;
      }
      updates.dates = editingPromise.dates;
    }
    if (Object.keys(updates).length === 0) {
      setEditingPromise(null);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await updateActiveClientPromise(
        editingPromise.activeClientId,
        editingPromise.id,
        updates,
      );
      if (response?.success === false) {
        throw new Error(response.message || "Unable to update this promise.");
      }
      setSuccess(response?.message || "Promise updated.");
      setEditingPromise(null);
      await loadClientPromises(selectedClientId);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update this promise."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id || !selectedClientId) return;
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const response = await deleteActiveClientPromise(
        deleteTarget.activeClientId,
        deleteTarget.id,
      );
      if (response?.success === false) {
        throw new Error(response.message || "Unable to delete this promise.");
      }
      setDeleteTarget(null);
      setSuccess(response?.message || "Promise deleted.");
      await loadClientPromises(selectedClientId);
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, "Unable to delete this promise."));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar role="admin" />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar title="Client Promise Tracker" role="admin" />
        <main className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <section className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 p-6 text-white shadow-xl sm:flex-row sm:items-center sm:p-8">
            <div>
              <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Admin module
              </span>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Client Promise Tracker
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Select a client, record commitments, and manage due dates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadClientProjects(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              {refreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh clients
            </button>
          </section>

          {error && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {success}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-56 items-center justify-center gap-3 text-sm font-semibold text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
              Loading active clients...
            </div>
          ) : clientProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Building2 className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No active clients found
              </p>
            </div>
          ) : (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <label className="block max-w-2xl space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                    Select active client
                  </span>
                  <select
                    value={selectedClientId}
                    onChange={handleClientChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10"
                  >
                    <option value="">Choose a client</option>
                    {clientProjects.map((client) => (
                      <option key={getClientId(client)} value={getClientId(client)}>
                        {client.clientName} | Project: {client.projectName || "—"}
                      </option>
                    ))}
                  </select>
                </label>
              </section>

              {selectedClient ? (
                <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-slate-900">
                        {selectedClient.clientName}
                      </h3>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {selectedClient.projectName}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                      Active
                    </span>
                  </div>

                  <div className="space-y-5 p-5">
                    <section>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Existing promises
                        </h4>
                        <button
                          type="button"
                          onClick={() => loadClientPromises(selectedClientId)}
                          disabled={loadingPromises}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-sky-700 hover:bg-sky-50 disabled:opacity-50"
                        >
                          {loadingPromises ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="h-3.5 w-3.5" />
                          )}
                          Reload
                        </button>
                      </div>
                      {loadingPromises && promises.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500">
                          Loading promises...
                        </p>
                      ) : promises.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500">
                          No promises recorded for this client yet.
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {promises.map((item, index) => {
                            const promiseId = getPromiseId(item);
                            const isEditing = editingPromise?.id === promiseId;
                            return (
                              <li
                                key={promiseId || `${selectedClientId}-${index}`}
                                className="rounded-xl border border-slate-100 px-3 py-2.5"
                              >
                                {isEditing ? (
                                  <form onSubmit={handleUpdate} className="space-y-2">
                                    <textarea
                                      required
                                      rows={2}
                                      value={editingPromise.text}
                                      onChange={(event) =>
                                        setEditingPromise({
                                          ...editingPromise,
                                          text: event.target.value,
                                        })
                                      }
                                      className="w-full resize-y rounded-lg border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-sky-500"
                                    />
                                    <DatesEditor
                                      dates={editingPromise.dates}
                                      onChange={(dates) =>
                                        setEditingPromise({ ...editingPromise, dates })
                                      }
                                    />
                                    <div className="flex gap-2">
                                      <button
                                        type="submit"
                                        disabled={saving}
                                        className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                                      >
                                        {saving && (
                                          <Loader2 className="h-3 w-3 animate-spin" />
                                        )}
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingPromise(null)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                                      >
                                        <X className="h-3 w-3" />
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                ) : (
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="flex min-w-0 items-start gap-2 text-sm text-slate-700">
                                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                      <span className="min-w-0">
                                        <span className="block break-words">
                                          {getPromiseText(item)}
                                        </span>
                                        <span className="mt-1 block text-[11px] font-medium text-slate-500">
                                          {item?.assignedTo
                                            ? `Assigned to ${item.assignedTo.name} (${item.assignedTo.role})`
                                            : "Not assigned yet"}
                                          {item?.status === "completed" && " · Completed"}
                                        </span>
                                      </span>
                                    </span>
                                    <div className="flex shrink-0 items-center gap-2">
                                      {getPromiseDates(item).length > 0 && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                          <CalendarDays className="h-3.5 w-3.5" />
                                          {getPromiseDates(item).map(formatDate).join(", ")}
                                        </span>
                                      )}
                                      {promiseId && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => beginEdit(item)}
                                            aria-label="Edit promise"
                                            className="rounded-lg p-1.5 text-sky-700 hover:bg-sky-50"
                                          >
                                            <Pencil className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setDeleteError("");
                                              setDeleteTarget({
                                                id: promiseId,
                                                activeClientId:
                                                  item?.activeClientId || selectedClientId,
                                                label: getPromiseText(item),
                                              });
                                            }}
                                            aria-label="Delete promise"
                                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </section>

                    <form onSubmit={handleCreate} className="space-y-3 border-t border-slate-100 pt-4">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Add a promise
                      </h4>
                      <textarea
                        required
                        rows={3}
                        value={draft.promise}
                        onChange={(event) =>
                          setDraft({ ...draft, promise: event.target.value })
                        }
                        placeholder="Describe the commitment for this client"
                        className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10"
                      />
                      <DatesEditor
                        dates={draft.dates}
                        onChange={(dates) => setDraft({ ...draft, dates })}
                      />
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <label className="block flex-1 space-y-1.5">
                          <span className="text-xs font-semibold text-slate-700">
                            Assign to (optional — trainers can assign later)
                          </span>
                          <select
                            value={draft.assigneeId}
                            onChange={(event) =>
                              setDraft({ ...draft, assigneeId: event.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-500"
                          >
                            <option value="">Leave unassigned (trainer will assign)</option>
                            {assignees.map((user) => (
                              <option key={user._id} value={user._id}>
                                {user.name} — {user.role === "admin" ? "Myself (admin)" : user.role}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                          Save promise
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Add every day the promise must be worked on — e.g. 3, 4 and 5 for three days in a row.
                      </p>
                    </form>
                  </div>
                </article>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  Select a client to view and manage its promises.
                </div>
              )}
            </>
          )}

          <ClientPromisesBoard
            key={`board-${success}`}
            role="admin"
            title="All client promises & assignments"
          />
        </main>
      </div>
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete client promise?"
        message={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.label}" from this client.`
            : ""
        }
        confirmText="Delete promise"
        isLoading={deleteLoading}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError("");
        }}
      />
    </div>
  );
};

export default AdminClientPromises;
