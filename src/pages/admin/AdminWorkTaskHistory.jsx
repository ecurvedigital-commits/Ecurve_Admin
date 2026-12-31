import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Loader2,
  Trash2,
  UserRound,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import ConfirmModal from "../../components/ConfirmModal";
import {
  deleteAdminWorkTask,
  getAdminWorkTasks,
  getAdminWorkTaskUsers,
} from "../../service/api/adminWorkTasks";

const getUserId = (user) => user?._id || user?.id || "";
const getSubmissionList = (task) =>
  task?.submissions || task?.employeeSubmissions || task?.updates || [];
const dateOnly = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (value, includeTime = false) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
};

const getEmployeeTaskDate = (task) =>
  task?.createdAt || task?.taskDate || task?.date;

const getStatusStyle = (status = "pending") => {
  const value = String(status).toLowerCase();
  if (["completed", "approved", "accepted"].includes(value)) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (["rejected", "cancelled"].includes(value)) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (["in progress", "in_progress", "under review"].includes(value)) {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  return "border-amber-200 bg-amber-50 text-amber-700";
};

const AdminWorkTaskHistory = () => {
  const tasksPerPage = 5;
  const [users, setUsers] = useState([]);
  const [employeeTasks, setEmployeeTasks] = useState([]);
  const [totals, setTotals] = useState({});
  const [userId, setUserId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [employeePage, setEmployeePage] = useState(1);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminWorkTaskUsers()
      .then((response) => {
        if (!response?.success) {
          throw new Error(response?.message || "Failed to load work task users.");
        }
        const userList =
          response.users ||
          response.data?.users ||
          (Array.isArray(response.data) ? response.data : []);
        if (active) setUsers(userList);
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(
            error.response?.data?.message ||
              error.message ||
              "Failed to load employees.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const filters = {};
    if (userId) filters.userId = userId;

    getAdminWorkTasks(filters)
      .then((response) => {
        if (!response?.success) {
          throw new Error(response?.message || "Failed to load work tasks.");
        }
        const payload = response.data || response;
        if (active) {
          setEmployeeTasks(
            payload.employeeTasks || response.employeeTasks || [],
          );
          setTotals(payload.totals || response.totals || {});
          setErrorMessage("");
        }
      })
      .catch((error) => {
        if (active) {
          setEmployeeTasks([]);
          setTotals({});
          setErrorMessage(
            error.response?.data?.message ||
              error.message ||
              "Failed to load work tasks.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingTasks(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const filteredEmployeeTasks = useMemo(
    () =>
      selectedDate
        ? employeeTasks.filter(
            (task) => dateOnly(getEmployeeTaskDate(task)) === selectedDate,
          )
        : employeeTasks,
    [employeeTasks, selectedDate],
  );

  const paginatedEmployeeTasks = useMemo(() => {
    const start = (employeePage - 1) * tasksPerPage;
    return filteredEmployeeTasks.slice(start, start + tasksPerPage);
  }, [employeePage, filteredEmployeeTasks]);

  const handleUserChange = (event) => {
    const nextUserId = event.target.value;
    setUserId(nextUserId);
    setEmployeePage(1);
    setLoadingTasks(true);
  };

  const employeeTaskCount =
    totals.employeeTasks ?? totals.totalEmployeeTasks ?? employeeTasks.length;
  const handleDeleteTask = async () => {
    if (!taskToDelete || deleteLoading) return;
    const taskId = taskToDelete.task?._id || taskToDelete.task?.id;
    if (!taskId) {
      setDeleteError("Task ID is missing; the task cannot be deleted.");
      return;
    }

    try {
      setDeleteLoading(true);
      setDeleteError("");
      setErrorMessage("");
      const response = await deleteAdminWorkTask("employee", taskId);
      if (!response?.success) {
        throw new Error(response?.message || "Failed to delete task.");
      }

      setEmployeeTasks((previous) =>
        previous.filter((task) => (task._id || task.id) !== taskId),
      );
      setEmployeePage((page) =>
        Math.max(
          1,
          Math.min(
            page,
            Math.ceil(
              Math.max(0, filteredEmployeeTasks.length - 1) / tasksPerPage,
            ) || 1,
          ),
        ),
      );
      setTotals((previous) => ({
        ...previous,
        employeeTasks: Math.max(
          0,
          Number(previous.employeeTasks ?? previous.totalEmployeeTasks ?? employeeTaskCount) -
            1,
        ),
      }));

      setTaskToDelete(null);
      setSuccessMessage(response.message || "Task deleted successfully.");
    } catch (error) {
      setDeleteError(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete task.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar role="admin" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Work Task History" role="admin" />
        <main className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8">
          {(errorMessage || successMessage) && (
            <div
              className={`flex items-center gap-2 rounded-2xl border p-4 text-xs font-semibold ${
                errorMessage
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {errorMessage ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              {errorMessage || successMessage}
            </div>
          )}

          <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-sm font-bold text-slate-900">
                Employee task history
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Browse daily employee tasks and submissions. Select a person to
                request their task history.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Employee
                </span>
                <select
                  value={userId}
                  onChange={handleUserChange}
                  disabled={loadingUsers}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-sky-500 disabled:opacity-60"
                >
                  <option value="">
                    {loadingUsers ? "Loading users..." : "All users"}
                  </option>
                  {users.map((user) => (
                    <option key={getUserId(user)} value={getUserId(user)}>
                      {user.name}
                      {user.isActive === false ? " (Inactive)" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Daily task / schedule date
                </span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setEmployeePage(1);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-sky-500"
                />
              </label>
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDate("");
                  setEmployeePage(1);
                }}
                className="mt-3 text-[11px] font-bold text-sky-700 hover:text-sky-800"
              >
                Clear date filter
              </button>
            )}
          </section>

          <section className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Employee tasks",
                value: employeeTaskCount,
                icon: ClipboardList,
                iconStyle: "bg-sky-50 text-sky-600",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <article
                  key={stat.label}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      {stat.label}
                    </span>
                    <span
                      className={`rounded-xl p-2 ${stat.iconStyle}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-extrabold text-slate-900">
                    {loadingTasks ? "—" : stat.value}
                  </p>
                </article>
              );
            })}
          </section>

          {loadingTasks ? (
            <div className="flex items-center justify-center gap-2 rounded-3xl border border-slate-100 bg-white py-16 text-xs text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
              Loading work task history...
            </div>
          ) : (
            <>
              <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <ClipboardList className="h-4 w-4 text-sky-600" />
                        Employee tasks
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Task creation date, assigned-by details, status and
                        employee submissions.
                      </p>
                    </div>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-[10px] font-bold text-sky-700">
                      {filteredEmployeeTasks.length}
                    </span>
                  </div>
                  {filteredEmployeeTasks.length === 0 ? (
                    <EmptyState message="No employee tasks found for these filters." />
                  ) : (
                    <div className="grid gap-4 xl:grid-cols-2">
                      {paginatedEmployeeTasks.map((task, index) => {
                        const taskId = task._id || task.id || index;
                        const submissions = getSubmissionList(task);
                        const employee =
                          task.employee || task.employeeId || task.user || {};
                        const assignedBy =
                          task.assignedBy || task.assignedById || {};
                        return (
                          <article
                            key={taskId}
                            className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wide text-sky-700">
                                  {task.projectName ||
                                    task.project?.projectName ||
                                    "Employee task"}
                                </p>
                                <h3 className="mt-1 break-words text-sm font-bold text-slate-900">
                                  {task.title || "Untitled task"}
                                </h3>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span
                                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${getStatusStyle(task.status)}`}
                                >
                                  {task.status || "Pending"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteError("");
                                    setTaskToDelete({ task, type: "employee" });
                                  }}
                                  className="rounded-lg border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50"
                                  aria-label={`Delete employee task ${task.title || ""}`}
                                  title="Delete task and embedded submissions"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            {(task.description || task.taskDescription) && (
                              <p className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                                {task.description || task.taskDescription}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5" />
                                Created {formatDate(getEmployeeTaskDate(task))}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <UserRound className="h-3.5 w-3.5" />
                                Assigned by {assignedBy.name || "—"}
                              </span>
                              {employee.name && (
                                <span>Employee: {employee.name}</span>
                              )}
                            </div>

                            <div className="border-t border-slate-100 pt-3">
                              <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                                Employee submissions ({submissions.length})
                              </p>
                              {submissions.length === 0 ? (
                                <p className="text-xs text-slate-400">
                                  No submissions yet.
                                </p>
                              ) : (
                                <div className="space-y-2">
                                  {submissions.map((submission, subIndex) => {
                                    const imageUrl =
                                      submission.imageUrl ||
                                      submission.fileUrl ||
                                      submission.url;
                                    return (
                                      <div
                                        key={
                                          submission._id ||
                                          submission.id ||
                                          subIndex
                                        }
                                        className="rounded-xl bg-slate-50 p-3"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <span className="text-[10px] text-slate-500">
                                            {formatDate(
                                              submission.submittedAt ||
                                                submission.createdAt,
                                              true,
                                            )}
                                          </span>
                                          {submission.reviewStatus && (
                                            <span
                                              className={`rounded-full border px-2 py-0.5 text-[9px] font-bold capitalize ${getStatusStyle(submission.reviewStatus)}`}
                                            >
                                              {submission.reviewStatus}
                                            </span>
                                          )}
                                        </div>
                                        {(submission.description ||
                                          submission.comment) && (
                                          <p className="mt-2 whitespace-pre-wrap text-xs text-slate-700">
                                            {submission.description ||
                                              submission.comment}
                                          </p>
                                        )}
                                        {imageUrl && (
                                          <a
                                            href={imageUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-sky-700"
                                          >
                                            View submission{" "}
                                            <ExternalLink className="h-3 w-3" />
                                          </a>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                  <TaskPagination
                    page={employeePage}
                    pageSize={tasksPerPage}
                    totalItems={filteredEmployeeTasks.length}
                    onPageChange={setEmployeePage}
                  />
                </section>
            </>
          )}
        </main>
      </div>
      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete employee task?"
        message={`Delete "${taskToDelete?.task?.title || "this employee task"}" and its embedded employee submissions?`}
        confirmText="Yes, delete"
        isLoading={deleteLoading}
        error={deleteError}
        onConfirm={handleDeleteTask}
        onCancel={() => {
          if (!deleteLoading) {
            setTaskToDelete(null);
            setDeleteError("");
          }
        }}
      />
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-xs text-slate-400">
    {message}
  </div>
);

const TaskPagination = ({ page, pageSize, totalItems, onPageChange }) => {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3">
      <p className="text-[11px] font-medium text-slate-500">
        Showing {(page - 1) * pageSize + 1}–
        {Math.min(page * pageSize, totalItems)} of {totalItems}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onPageChange((currentPage) => currentPage - 1)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-[11px] font-bold text-slate-600">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => onPageChange((currentPage) => currentPage + 1)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AdminWorkTaskHistory;
