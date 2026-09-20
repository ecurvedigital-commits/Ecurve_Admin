import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { Clock, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import {
  getAssignedTasks,
  updateTaskStatus,
} from "../../service/api/trainerService";

const TlAssignTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const res = await getAssignedTasks();
        if (res?.success) {
          setTasks(res.tasks || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      setUpdatingId(taskId);
      const res = await updateTaskStatus(taskId, newStatus);
      if (res?.success) {
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)),
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityStyle = (priority = "normal") => {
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
        <Topbar title="Assigned Daily Tasks & Updates" role="trainer" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-600" />
              Tasks Assigned to You by Admin
            </h3>

            {loading ? (
              <div className="py-16 flex justify-center items-center gap-2 text-slate-400 text-xs">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                <span>Loading assigned tasks...</span>
              </div>
            ) : tasks.length === 0 ? (
              <p className="text-center text-slate-400 text-xs py-8">
                No tasks assigned to you.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {tasks.map((task) => (
                  <div
                    key={task._id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-800 text-sm">
                          {task.title}
                        </span>
                        <span
                          className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-md border ${getPriorityStyle(
                            task.priority,
                          )}`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-slate-500">{task.description}</p>
                      <p className="text-[10px] text-slate-400">
                        Assigned by: {task.assignedBy?.name || "Super Admin"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {["pending", "in-progress", "completed"].map((st) => (
                        <button
                          key={st}
                          disabled={updatingId === task._id}
                          onClick={() => handleStatusChange(task._id, st)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase transition cursor-pointer border ${
                            task.status === st
                              ? st === "completed"
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : st === "in-progress"
                                  ? "bg-amber-500 text-white border-amber-500"
                                  : "bg-slate-800 text-white border-slate-800"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {updatingId === task._id && task.status === st ? (
                            <Loader2 className="h-3 w-3 animate-spin inline mr-1" />
                          ) : null}
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default TlAssignTasks;
