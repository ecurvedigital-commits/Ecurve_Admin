import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  FolderPlus,
  UserPlus,
  CheckCircle2,
  Loader2,
  Briefcase,
} from "lucide-react";
import { addClientProject } from "../../service/api/clientProject";

const AddProjectClient = () => {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    clientName: "",
    projectName: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const payload = {
        clientName: formData.clientName,
        projectName: formData.projectName,
      };

      const res = await addClientProject(payload);

      if (res?.success !== false) {
        setSuccessMessage("Project and Client successfully registered!");
        setFormData({
          clientName: "",
          projectName: "",
        });
      } else {
        setErrorMessage(res?.message || "Failed to add project and client.");
      }
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar title="Add Project & Client" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          <div className="w-full bg-gradient-to-r from-sky-900 via-slate-900 to-sky-950 border border-sky-900/50 rounded-3xl p-6 sm:p-8 shadow-xl shadow-sky-950/10 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
            <div className="space-y-1 relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[10px] font-bold uppercase tracking-wider">
                <FolderPlus className="h-3.5 w-3.5" />
                <span>Onboarding Module</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Add New Project & Client
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Register a new client name and their respective project name
                simultaneously.
              </p>
            </div>
          </div>

          {successMessage && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-3 shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-3 shadow-sm">
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 max-w-2xl">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="h-9 w-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Client & Project Info
                  </h3>
                  <p className="text-xs text-slate-400">
                    Provide client name and project name
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <UserPlus className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      Client Name <span className="text-rose-500">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    name="clientName"
                    value={formData.clientName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Acme Corp"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      Project Name <span className="text-rose-500">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    name="projectName"
                    value={formData.projectName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Mobile App Redesign"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-start gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-lg shadow-sky-600/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving Record...</span>
                  </>
                ) : (
                  <>
                    <FolderPlus className="h-4 w-4" />
                    <span>Save Project & Client</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default AddProjectClient;
