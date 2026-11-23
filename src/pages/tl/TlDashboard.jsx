import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  FolderGit2,
  CheckCircle2,
  Clock,
  ArrowRight,
  Loader2,
  Calendar,
  AlertCircle,
} from "lucide-react";
import {
  getTrainerDashboard,
  updateTaskStatus,
} from "../../service/api/trainerService";

const TlDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const res = await getTrainerDashboard();
        if (active && res?.success) {
          setData(res);
        } else if (active) {
          setDashboardError(
            res?.message || "Failed to load trainer dashboard.",
          );
        }
      } catch (error) {
        if (active) {
          setDashboardError(
            error.response?.data?.message ||
              "Failed to load trainer dashboard.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusToggle = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === "completed" ? "pending" : "completed";
    try {
      setUpdatingTaskId(taskId);
      const res = await updateTaskStatus(taskId, nextStatus);
      if (res?.success) {
        setData((prev) => ({
          ...prev,
          recentTasks: (prev?.recentTasks || []).map((task) =>
            task._id === taskId ? { ...task, status: nextStatus } : task,
          ),
        }));
      }
    } catch (error) {
      setDashboardError(
        error.response?.data?.message || "Failed to update task status.",
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getPriorityBadge = (priority = "normal") => {
    switch (priority.toLowerCase()) {
      case "high":
      case "urgent":
        return "bg-rose-50 text-rose-600 border-rose-100";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar role="trainer" />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Trainer Dashboard" role="trainer" />

        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {dashboardError && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{dashboardError}</span>
            </div>
          )}
          {loading ? (
            <div className="py-24 flex justify-center items-center gap-2 text-slate-400 text-xs">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              <span>Loading dashboard...</span>
            </div>
          ) : !data ? (
            <div className="py-24 text-center text-slate-400 text-xs">
              {dashboardError || "Failed to load trainer dashboard."}
            </div>
          ) : (
            <>
              {/* Profile Card Banner */}
              <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 rounded-3xl p-6 text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {data.profile?.profilePhoto ? (
                    <img
                      src={data.profile.profilePhoto}
                      alt={data.profile.name}
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-white/30"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-2xl bg-white/20 flex items-center justify-center font-bold text-xl uppercase">
                      {(data.profile?.name || "TR").slice(0, 2)}
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-bold">{data.profile?.name}</h2>
                    <p className="text-white/80 text-xs">
                      {data.profile?.designation} &bull;{" "}
                      {data.profile?.department}
                    </p>
                    <p className="text-white/60 text-[11px] mt-0.5">
                      {data.profile?.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white/10 backdrop-blur-xs px-4 py-2 rounded-2xl text-center border border-white/20">
                    <span className="text-[10px] uppercase font-bold block text-white/80">
                      Projects
                    </span>
                    <span className="text-lg font-mono font-bold">
                      {data.stats?.totalAssignedProjects ?? 0}
                    </span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-xs px-4 py-2 rounded-2xl text-center border border-white/20">
                    <span className="text-[10px] uppercase font-bold block text-white/80">
                      Tasks
                    </span>
                    <span className="text-lg font-mono font-bold">
                      {data.stats?.totalAssignedTasks ?? 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid: Projects and Tasks */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Projects */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FolderGit2 className="h-4 w-4 text-emerald-600" />
                      Assigned Projects
                    </h3>
                    <button
                      onClick={() => navigate("/tl/projects")}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      View All <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {!data.recentProjects || data.recentProjects.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      No assigned projects yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {data.recentProjects.map((proj) => (
                        <div key={proj._id} className="py-3.5 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-slate-800">
                              {proj.projectName}
                            </h4>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                              <Calendar className="h-3 w-3" />
                              {formatDate(proj.deadline)}
                            </span>
                          </div>
                          <p className="text-slate-500 text-[11px] line-clamp-2">
                            {proj.description}
                          </p>
                          <p className="text-[10px] text-slate-400 pt-0.5">
                            Assigned by: {proj.assignedBy?.name || "Admin"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Tasks */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-emerald-600" />
                      Assigned Daily Tasks
                    </h3>
                  </div>

                  {!data.recentTasks || data.recentTasks.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      No assigned tasks.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {data.recentTasks.map((task) => (
                        <div
                          key={task._id}
                          className="py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-800">
                                {task.title}
                              </h4>
                              <span
                                className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-md border ${getPriorityBadge(
                                  task.priority,
                                )}`}
                              >
                                {task.priority}
                              </span>
                            </div>
                            <p className="text-slate-500 text-[11px]">
                              {task.description}
                            </p>
                          </div>

                          <button
                            onClick={() =>
                              handleStatusToggle(task._id, task.status)
                            }
                            disabled={updatingTaskId === task._id}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition shrink-0 disabled:opacity-60 ${
                              task.status === "completed"
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100"
                                : "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100"
                            }`}
                          >
                            {updatingTaskId === task._id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            <span className="capitalize">{task.status}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default TlDashboard;
