import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { FolderGit2, Calendar, User, Download, Loader2 } from "lucide-react";
import { getAssignedProjects } from "../../service/api/trainerService";

const TlProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const res = await getAssignedProjects();
        if (res?.success) {
          setProjects(res.projects || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar role="trainer" />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Assigned Projects (From Admin)" role="trainer" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {loading ? (
            <div className="py-24 flex justify-center items-center gap-2 text-slate-400 text-xs">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              <span>Loading projects...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="py-24 text-center text-slate-400 text-xs">
              No assigned projects from Admin found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {projects.map((proj) => (
                <div
                  key={proj._id}
                  className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                        Active Project
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                        <Calendar className="h-3.5 w-3.5" /> Deadline:{" "}
                        {formatDate(proj.deadline)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {proj.projectName}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {proj.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1.5 font-medium">
                      <User className="h-3.5 w-3.5 text-emerald-600" /> Assigned
                      by {proj.assignedBy?.name || "Admin"}
                    </span>
                    {proj.attachment && (
                      <a
                        href={proj.attachment}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                      >
                        <Download className="h-3.5 w-3.5" /> Attachment
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default TlProjects;
