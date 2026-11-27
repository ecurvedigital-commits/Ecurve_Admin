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
  Video,
  ExternalLink,
  Megaphone,
  Target,
} from "lucide-react";
import {
  getTrainerDashboard,
  updateTaskStatus,
} from "../../service/api/trainerService";
import {
  getMarketingSubmissions,
  getMarketingEmployeesWithTargets,
} from "../../service/api/marketing";

const TlDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [marketingSubmissions, setMarketingSubmissions] = useState([]);
  const [marketingSubmissionTotal, setMarketingSubmissionTotal] = useState(0);
  const [marketingSubmissionsLoading, setMarketingSubmissionsLoading] =
    useState(true);
  const [marketingSubmissionsError, setMarketingSubmissionsError] = useState("");
  const [marketingTargets, setMarketingTargets] = useState([]);
  const [marketingTargetsLoading, setMarketingTargetsLoading] = useState(true);
  const [marketingTargetsError, setMarketingTargetsError] = useState("");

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

  useEffect(() => {
    let active = true;

    getMarketingEmployeesWithTargets("trainer")
      .then((response) => {
        if (!response?.success) {
          throw new Error(
            response?.message || "Failed to load marketing targets.",
          );
        }
        if (!active) return;
        const employees =
          response.employees ||
          response.data?.employees ||
          (Array.isArray(response.data) ? response.data : []);
        if (!Array.isArray(employees)) {
          throw new Error("The marketing employee targets response was invalid.");
        }
        const list = employees.flatMap((employee) =>
          ["daily", "weekly", "monthly"].flatMap((periodType) =>
            (employee.assignedTargets?.[periodType] || []).map((target) => ({
              ...target,
              periodType: target.periodType || periodType,
              marketingEmployeeId: employee,
            })),
          ),
        );
        setMarketingTargets(list);
      })
      .catch((error) => {
        if (active) {
          setMarketingTargetsError(
            error.response?.data?.message ||
              error.message ||
              "Failed to load marketing targets.",
          );
        }
      })
      .finally(() => {
        if (active) setMarketingTargetsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    getMarketingSubmissions()
      .then((response) => {
        if (!response?.success) {
          throw new Error(
            response?.message || "Failed to load marketing submissions.",
          );
        }
        if (!active) return;
        const list =
          response.submissions ||
          response.data?.submissions ||
          (Array.isArray(response.data) ? response.data : []);
        if (!Array.isArray(list)) {
          throw new Error("The marketing submissions response was invalid.");
        }
        setMarketingSubmissions(list);
        setMarketingSubmissionTotal(response.total ?? list.length);
      })
      .catch((error) => {
        if (active) {
          setMarketingSubmissionsError(
            error.response?.data?.message ||
              error.message ||
              "Failed to load marketing submissions.",
          );
        }
      })
      .finally(() => {
        if (active) setMarketingSubmissionsLoading(false);
      });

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

  const creatorVideos = data?.recentCreatorVideos || [];
  const getCreatorVideoUrl = (video) =>
    video.videoUrl ||
    (typeof video.video === "string" ? video.video : video.video?.url) ||
    video.url;
  const getCreatorVideoStatusStyle = (status = "pending") => {
    const normalizedStatus = status.toLowerCase();
    if (normalizedStatus === "approved") {
      return "border-emerald-100 bg-emerald-50 text-emerald-700";
    }
    if (normalizedStatus === "rejected") {
      return "border-rose-100 bg-rose-50 text-rose-700";
    }
    return "border-amber-100 bg-amber-50 text-amber-700";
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

              <section className="space-y-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Target className="h-4 w-4 text-violet-600" />
                      Marketing targets
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Admin-wide and your assigned targets
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/marketing")}
                    className="flex items-center gap-1 text-xs font-bold text-violet-700 hover:text-violet-800"
                  >
                    Manage targets <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {marketingTargetsLoading ? (
                  <div className="flex items-center justify-center gap-2 rounded-2xl bg-slate-50 py-8 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading marketing targets...
                  </div>
                ) : marketingTargetsError ? (
                  <p className="flex items-center gap-2 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {marketingTargetsError}
                  </p>
                ) : marketingTargets.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 py-8 text-center text-xs text-slate-400">
                    No marketing targets assigned yet.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {marketingTargets.slice(0, 6).map((target, index) => {
                      const employee =
                        target.marketingEmployeeId ||
                        target.marketingEmployee ||
                        {};
                      const isAdminWide =
                        target.assignmentScope === "all_trainers";
                      return (
                        <article
                          key={target._id || target.id || index}
                          className="rounded-2xl border border-slate-100 p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-slate-900">
                                {employee.name || employee.email || "Marketing employee"}
                              </p>
                              <p className="mt-1 text-[11px] capitalize text-slate-500">
                                {target.periodType || "Period"} ·{" "}
                                {formatDate(target.periodStart)} –{" "}
                                {formatDate(target.periodEnd)}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${
                                isAdminWide
                                  ? "bg-violet-50 text-violet-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {isAdminWide ? "All trainers" : "Your target"}
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                            <p>
                              Email{" "}
                              <span className="font-bold text-slate-800">
                                {target.approvedEmails ?? 0}/{target.emailTarget ?? 0}
                              </span>
                            </p>
                            <p>
                              WhatsApp{" "}
                              <span className="font-bold text-slate-800">
                                {target.approvedWhatsappMessages ?? 0}/
                                {target.whatsappTarget ?? 0}
                              </span>
                            </p>
                          </div>
                          <p className="mt-2 text-[11px] font-semibold text-slate-700">
                            Productivity: {target.productivityPercent ?? 0}%
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Megaphone className="h-4 w-4 text-sky-600" />
                      Sales & Marketing uploads
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {marketingSubmissionTotal} employee submissions
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/marketing")}
                    className="flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-800"
                  >
                    Review all <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {marketingSubmissionsLoading ? (
                  <div className="flex items-center justify-center gap-2 rounded-2xl bg-slate-50 py-8 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading marketing uploads...
                  </div>
                ) : marketingSubmissionsError ? (
                  <p className="flex items-center gap-2 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {marketingSubmissionsError}
                  </p>
                ) : marketingSubmissions.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 py-8 text-center text-xs text-slate-400">
                    No marketing submissions found.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {marketingSubmissions.slice(0, 6).map((submission, index) => {
                      const employee =
                        submission.marketingEmployeeId ||
                        submission.marketingEmployee ||
                        submission.employee ||
                        {};
                      const attachmentUrl =
                        submission.attachmentUrl ||
                        submission.proofUrl ||
                        submission.imageUrl ||
                        submission.fileUrl;
                      const status =
                        submission.reviewStatus || submission.status || "pending";
                      const submissionId =
                        submission._id ||
                        submission.id ||
                        submission.submissionId ||
                        index;

                      return (
                        <article
                          key={submissionId}
                          className="overflow-hidden rounded-2xl border border-slate-100 bg-white"
                        >
                          {attachmentUrl && (
                            <a
                              href={attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="block bg-slate-50"
                            >
                              <img
                                src={attachmentUrl}
                                alt={`${employee.name || "Marketing employee"} submission proof`}
                                className="h-40 w-full object-contain"
                              />
                            </a>
                          )}
                          <div className="space-y-2 p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-slate-900">
                                  {employee.name || employee.email || "Marketing employee"}
                                </p>
                                <p className="mt-1 text-[11px] capitalize text-slate-500">
                                  {submission.channel || "Marketing"} ·{" "}
                                  {formatDate(
                                    submission.workDate ||
                                      submission.submittedAt ||
                                      submission.createdAt,
                                  )}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-full border border-amber-100 bg-amber-50 px-2 py-1 text-[9px] font-bold capitalize text-amber-700">
                                {status}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600">
                              {submission.emailsSent ?? 0} emails ·{" "}
                              {submission.whatsappMessagesSent ?? 0} WhatsApp
                            </p>
                            {submission.description && (
                              <p className="line-clamp-2 text-[11px] text-slate-500">
                                {submission.description}
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Video className="h-4 w-4 text-indigo-600" />
                      Creator video uploads
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Latest {creatorVideos.length} submissions from content creators
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-center">
                      <span className="block text-[9px] font-bold uppercase tracking-wide text-slate-500">
                        Total uploads
                      </span>
                      <span className="text-sm font-extrabold text-slate-800">
                        {data.stats?.totalCreatorVideoSubmissions ?? 0}
                      </span>
                    </div>
                    <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-center">
                      <span className="block text-[9px] font-bold uppercase tracking-wide text-amber-700">
                        Pending reviews
                      </span>
                      <span className="text-sm font-extrabold text-amber-800">
                        {data.stats?.pendingCreatorVideoReviews ?? 0}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate("/tl/creator-videos")}
                      className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
                    >
                      View all <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {creatorVideos.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 py-8 text-center text-xs text-slate-400">
                    No creator videos have been submitted yet.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {creatorVideos.slice(0, 5).map((video, index) => {
                      const creator = video.creatorId || video.creator || {};
                      const task = video.taskId || video.task || {};
                      const videoUrl = getCreatorVideoUrl(video);
                      const status = video.reviewStatus || "pending";

                      return (
                        <article
                          key={video._id || video.submissionId || index}
                          className="overflow-hidden rounded-2xl border border-slate-100 bg-white"
                        >
                          {videoUrl ? (
                            <video
                              className="aspect-video w-full bg-slate-950 object-contain"
                              controls
                              preload="metadata"
                              src={videoUrl}
                            >
                              Your browser does not support video playback.
                            </video>
                          ) : (
                            <div className="flex aspect-video items-center justify-center bg-slate-100 text-slate-400">
                              <Video className="h-8 w-8" />
                            </div>
                          )}
                          <div className="space-y-2.5 p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h4 className="truncate text-xs font-bold text-slate-900">
                                  {task.title || video.title || "Creator video"}
                                </h4>
                                <p className="mt-1 truncate text-[11px] text-slate-500">
                                  {creator.name || video.creatorName || "Content creator"}
                                  {creator.email ? ` · ${creator.email}` : ""}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-bold capitalize ${getCreatorVideoStatusStyle(status)}`}
                              >
                                {status}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                              <span>
                                Submitted {formatDate(video.submittedAt)}
                              </span>
                              {videoUrl && (
                                <a
                                  href={videoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex shrink-0 items-center gap-1 font-bold text-indigo-600 hover:text-indigo-700"
                                >
                                  Open <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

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
