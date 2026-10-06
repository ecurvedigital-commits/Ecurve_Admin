import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  Trash2,
  CheckCircle2,
  Loader2,
  Building2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { getAdminUsers } from "../../service/api/users";
import {
  getActiveClients,
  assignActiveClientProject,
  deleteActiveClientProject,
} from "../../service/api/activeClient";
import { getClientProjects } from "../../service/api/clientProject";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const ActiveClients = () => {
  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projectList, setProjectList] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [clientName, setClientName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [monthYear, setMonthYear] = useState("");
  const [tasks, setTasks] = useState([
    { week: "", days: [], text: "", assignee: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [modalImage, setModalImage] = useState(null);

  const [filterDate, setFilterDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const fetchInitialData = async () => {
    setFetching(true);
    try {
      const [usersRes, clientsRes, projectsRes] = await Promise.all([
        getAdminUsers(),
        getActiveClients(),
        getClientProjects(),
      ]);

      if (usersRes?.success && Array.isArray(usersRes?.users)) {
        setEmployees(usersRes.users);
      } else if (Array.isArray(usersRes)) {
        setEmployees(usersRes);
      }

      if (clientsRes?.success && Array.isArray(clientsRes?.data)) {
        setClients(clientsRes.data);
      } else if (Array.isArray(clientsRes)) {
        setClients(clientsRes);
      }

      if (projectsRes?.success && Array.isArray(projectsRes?.data)) {
        setProjectList(projectsRes.data);
      } else if (Array.isArray(projectsRes)) {
        setProjectList(projectsRes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleProjectSelect = (e) => {
    const selectedId = e.target.value;
    setSelectedProjectId(selectedId);

    const foundProject = projectList.find((item) => item._id === selectedId);
    if (foundProject) {
      setClientName(foundProject.clientName || "");
      setProjectName(foundProject.projectName || "");
    } else {
      setClientName("");
      setProjectName("");
    }
  };

  const handleStartDateChange = (e) => {
    const val = e.target.value;
    setStartDate(val);
    if (val) {
      const dateObj = new Date(val);
      const formattedMonthYear = dateObj.toLocaleString("en-US", {
        month: "long",
        year: "numeric",
      });
      setMonthYear(formattedMonthYear);

      const firstDayOfMonth = new Date(
        dateObj.getFullYear(),
        dateObj.getMonth(),
        1,
      );
      const dayIndex = dateObj.getDate();
      const calculatedWeek = `Week ${Math.ceil((dayIndex + firstDayOfMonth.getDay()) / 7)}`;

      const updatedTasks = [...tasks];
      if (updatedTasks.length > 0) {
        updatedTasks[0].week = calculatedWeek;
      }
      setTasks(updatedTasks);
    }
  };

  const handleAddTaskField = () => {
    setTasks([...tasks, { week: "", days: [], text: "", assignee: "" }]);
  };

  const handleTaskChange = (index, field, value) => {
    const updated = [...tasks];
    updated[index][field] = value;
    setTasks(updated);
  };

  const handleDayToggle = (index, day) => {
    const updated = [...tasks];
    const currentDays = updated[index].days || [];
    if (currentDays.includes(day)) {
      updated[index].days = currentDays.filter((d) => d !== day);
    } else {
      updated[index].days = [...currentDays, day];
    }
    setTasks(updated);
  };

  const handleRemoveTaskField = (index) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const handleAssignProject = async (e) => {
    e.preventDefault();
    if (!clientName || !projectName || !monthYear) return;

    setLoading(true);
    try {
      const payload = {
        clientName,
        projectName,
        description,
        monthYear,
        startDate,
        endDate,
        tasks: tasks.filter(
          (t) =>
            t.week.trim() !== "" &&
            t.text.trim() !== "" &&
            t.assignee &&
            t.days.length > 0,
        ),
      };

      const res = await assignActiveClientProject(payload);
      if (res?.success || res) {
        setSuccessMsg("Project and responsibilities assigned successfully!");
        setSelectedProjectId("");
        setClientName("");
        setProjectName("");
        setDescription("");
        setStartDate("");
        setEndDate("");
        setMonthYear("");
        setTasks([{ week: "", days: [], text: "", assignee: "" }]);
        setCurrentPage(1);
        fetchInitialData();
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClient = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?"))
      return;
    try {
      await deleteActiveClientProject(id);
      setClients(clients.filter((c) => c._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getAssigneeName = (assignee) => {
    if (!assignee) return "Unassigned";
    if (typeof assignee === "object" && assignee.name) return assignee.name;
    const foundEmp = employees.find((emp) => emp._id === assignee);
    return foundEmp ? foundEmp.name : "Staff";
  };

  const processedClients = clients.map((client) => {
    const filteredSubmissions = filterDate
      ? (client.submissions || []).filter((sub) => {
          if (!sub.submittedAt) return false;
          const subDateOnly = new Date(sub.submittedAt)
            .toISOString()
            .split("T")[0];
          return subDateOnly === filterDate;
        })
      : client.submissions || [];

    return {
      ...client,
      filteredSubmissions,
    };
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentClients = processedClients.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(processedClients.length / itemsPerPage) || 1;

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Active Client & Responsibility Management" />
        <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto">
          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-base font-extrabold text-slate-900">
                Assign Project & Staff Responsibilities
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select project timeline via calendar, auto-configure weeks, and
                assign flexible days.
              </p>
            </div>

            <form onSubmit={handleAssignProject} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Project
                </label>
                <select
                  value={selectedProjectId}
                  onChange={handleProjectSelect}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:bg-white focus:border-sky-500 cursor-pointer"
                >
                  <option value="">Select a client project</option>
                  {projectList.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.clientName} - {item.projectName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    readOnly
                    placeholder="Auto-filled from selection"
                    value={clientName}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 outline-none cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Project Name
                  </label>
                  <input
                    type="text"
                    required
                    readOnly
                    placeholder="Auto-filled from selection"
                    value={projectName}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 outline-none cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Start Date (Calendar)
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-sky-500 cursor-pointer font-medium text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    End Date (Calendar)
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-sky-500 cursor-pointer font-medium text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Month & Year (Auto)
                  </label>
                  <input
                    type="text"
                    required
                    readOnly
                    placeholder="Auto-calculated"
                    value={monthYear}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 outline-none cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Project Description
                </label>
                <input
                  type="text"
                  placeholder="Brief outline of deliverables"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-sky-500"
                />
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Week & Day-Wise Task Allocations
                  </label>
                  <button
                    type="button"
                    onClick={handleAddTaskField}
                    className="text-xs font-bold text-sky-600 hover:text-sky-700 cursor-pointer"
                  >
                    + Add Task Item
                  </button>
                </div>

                {tasks.map((task, index) => (
                  <div
                    key={index}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        placeholder="Week (e.g. Week 1)"
                        value={task.week}
                        onChange={(e) =>
                          handleTaskChange(index, "week", e.target.value)
                        }
                        className="w-full sm:w-40 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-sky-500"
                      />

                      <input
                        type="text"
                        placeholder="Task details (e.g. Design wireframes)"
                        value={task.text}
                        onChange={(e) =>
                          handleTaskChange(index, "text", e.target.value)
                        }
                        className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-sky-500"
                      />

                      <select
                        value={task.assignee}
                        onChange={(e) =>
                          handleTaskChange(index, "assignee", e.target.value)
                        }
                        className="w-full sm:w-48 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:border-sky-500"
                      >
                        <option value="">Select Assignee</option>
                        {employees.map((emp) => (
                          <option key={emp._id} value={emp._id}>
                            {emp.name} ({emp.department || emp.role || "Staff"})
                          </option>
                        ))}
                      </select>

                      {tasks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTaskField(index)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl cursor-pointer self-center"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-500">
                        Select Days:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {DAYS_OF_WEEK.map((day) => {
                          const isSelected = task.days?.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => handleDayToggle(index, day)}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                                isSelected
                                  ? "bg-sky-500 text-white border-sky-500 shadow-sm"
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-bold shadow-md shadow-sky-500/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Save & Assign Responsibilities</span>
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Active Client Projects & Employee Submissions Review
              </h3>

              <div className="flex items-center gap-2">
                <div className="relative flex items-center">
                  <Calendar className="absolute left-3.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => {
                      setFilterDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-sky-500 font-medium text-slate-700 cursor-pointer"
                  />
                </div>
                {filterDate && (
                  <button
                    onClick={() => {
                      setFilterDate("");
                      setCurrentPage(1);
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Clear Date
                  </button>
                )}
              </div>
            </div>

            {fetching ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
              </div>
            ) : clients.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                No active client projects currently configured.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {currentClients.map((client) => (
                    <div
                      key={client._id}
                      className="p-5 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 bg-sky-100 text-sky-700 rounded-lg flex items-center gap-1.5">
                            <Building2 className="h-3 w-3" />
                            {client.clientName}
                          </span>
                          <button
                            onClick={() => handleDeleteClient(client._id)}
                            className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900">
                          {client.projectName}
                        </h4>
                        {client.description && (
                          <p className="text-xs text-slate-600">
                            {client.description}
                          </p>
                        )}
                        {(client.startDate || client.endDate) && (
                          <p className="text-[11px] font-mono text-slate-400">
                            Timeline: {client.startDate} to {client.endDate}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                          Assigned Responsibilities:
                        </span>
                        {client.tasks?.length > 0 ? (
                          <ul className="space-y-2">
                            {client.tasks.map((t, i) => (
                              <li
                                key={i}
                                className="text-xs bg-white p-3 rounded-xl border border-slate-200 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                    {t.week}
                                  </span>
                                  <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                                    {getAssigneeName(t.assignee)}
                                  </span>
                                </div>
                                <p className="text-slate-800 font-semibold">
                                  {t.text}
                                </p>
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {t.days?.map((day, dIdx) => (
                                    <span
                                      key={dIdx}
                                      className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium"
                                    >
                                      {day}
                                    </span>
                                  ))}
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-slate-400">
                            No tasks specified.
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wide">
                            Employee Submissions{" "}
                            {filterDate ? `(${filterDate})` : ""}:
                          </span>
                        </div>

                        {client.filteredSubmissions?.length > 0 ? (
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {client.filteredSubmissions.map((sub, sIdx) => {
                              const submissionDate = sub.submittedAt
                                ? new Date(sub.submittedAt).toLocaleDateString()
                                : "";
                              const submissionTime = sub.submittedAt
                                ? new Date(sub.submittedAt).toLocaleTimeString(
                                    [],
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )
                                : "";

                              return (
                                <div
                                  key={sIdx}
                                  className="text-xs bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-slate-900">
                                      {sub.employeeId?.name ||
                                        getAssigneeName(sub.employeeId)}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {submissionDate} at {submissionTime}
                                    </span>
                                  </div>
                                  <p className="text-slate-700 font-medium">
                                    {sub.taskText}
                                  </p>
                                  {sub.comment && (
                                    <p className="text-[11px] text-slate-500 italic">
                                      "{sub.comment}"
                                    </p>
                                  )}
                                  {sub.screenshot && (
                                    <button
                                      onClick={() =>
                                        setModalImage(sub.screenshot)
                                      }
                                      className="text-[11px] font-bold text-sky-600 hover:underline flex items-center gap-1 cursor-pointer pt-1"
                                    >
                                      <Eye className="h-3 w-3" /> View
                                      Screenshot
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">
                            {filterDate
                              ? "No submissions found for this date."
                              : "No submissions yet."}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-xs text-slate-500">
                      Showing page{" "}
                      <span className="font-bold text-slate-900">
                        {currentPage}
                      </span>{" "}
                      of{" "}
                      <span className="font-bold text-slate-900">
                        {totalPages}
                      </span>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        disabled={currentPage === 1}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages),
                          )
                        }
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {modalImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative max-w-lg w-full bg-white rounded-3xl p-4 shadow-2xl flex flex-col items-center">
            <button
              onClick={() => setModalImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-sm font-bold text-slate-800 mb-3 self-start pl-2">
              Submission Screenshot
            </h3>
            <img
              src={modalImage}
              alt="Preview"
              className="max-h-[75vh] w-auto rounded-2xl object-contain border border-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ActiveClients;
