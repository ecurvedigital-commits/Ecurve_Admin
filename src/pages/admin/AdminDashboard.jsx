import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  Sparkles,
  ArrowUpRight,
  Code2,
  Megaphone,
  Share2,
  Palette,
} from "lucide-react";
import { getAdminDashboardData } from "../../service/api/dashboard";
import AdminProjectUploadProductivity from "./AdminProjectUploadProductivity";
import ProjectOnboardingDashboardSummary from "../../components/ProjectOnboardingSummary";
import CodebaseOverview from "../../components/CodebaseOverview";
import TodayProjectTasks from "../../components/TodayProjectTasks";
import ProjectStatusBoard from "../../components/ProjectStatusBoard";
import ClientPromisesBoard from "../../components/ClientPromisesBoard";
import FollowUpSheet from "../../components/FollowUpSheet";
import SubtaskBoard from "../../components/SubtaskBoard";
import ProjectUpdatesBoard from "../../components/ProjectUpdatesBoard";
import DailyWorkReportCard from "../../components/DailyWorkReportCard";

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboardStats = async () => {
      try {
        const response = await getAdminDashboardData();
        if (response?.success === false) {
          throw new Error(
            response.message || "Unable to load project statistics.",
          );
        }
        if (active) {
          setDashboard(response?.data || null);
        }
      } catch (error) {
        if (active) {
          setStatsError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load project statistics.",
          );
        }
      } finally {
        if (active) setLoadingStats(false);
      }
    };

    loadDashboardStats();
    return () => {
      active = false;
    };
  }, []);

  const corePillars = [
    {
      title: "Google Ads Dominance",
      badge: "Performance Marketing",
      desc: "High ROI Search, Display & Performance Max campaigns engineered for hyper-targeted conversions.",
      growth: "+140%",
      icon: Megaphone,
      gradient: "from-blue-600 via-sky-500 to-cyan-400",
      accent: "text-sky-500 bg-sky-50 border-sky-200",
      glow: "hover:shadow-sky-500/20",
    },
    {
      title: "Meta Ads Scaling",
      badge: "Social Growth Engine",
      desc: "Data-driven Facebook & Instagram funnels turning views into high-paying enterprise customers.",
      growth: "+165%",
      icon: Share2,
      gradient: "from-blue-700 via-indigo-600 to-purple-600",
      accent: "text-indigo-600 bg-indigo-50 border-indigo-200",
      glow: "hover:shadow-indigo-500/20",
    },
    {
      title: "Full-Stack Development",
      badge: "Tech Architecture",
      desc: "Scalable MERN stack web applications, cloud ERP systems, and robust API microservices.",
      growth: "+180%",
      icon: Code2,
      gradient: "from-emerald-600 via-teal-500 to-cyan-500",
      accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
      glow: "hover:shadow-emerald-500/20",
    },
    {
      title: "Brand & Graphic Design",
      badge: "Visual Excellence",
      desc: "World-class UI/UX, brand identities, high-converting ad creatives, and impactful visual branding.",
      growth: "+130%",
      icon: Palette,
      gradient: "from-pink-600 via-rose-500 to-amber-500",
      accent: "text-pink-600 bg-pink-50 border-pink-200",
      glow: "hover:shadow-pink-500/20",
    },
  ];

  return (
    <div className="h-screen bg-slate-50/50 flex overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <Topbar title="Admin Overview" />

        <main className="flex-1 min-h-0 p-4 sm:p-6 lg:p-8 space-y-7 overflow-y-auto">
          <ClientPromisesBoard role="admin" title="Active Client Promises" compact />
          <SubtaskBoard />
          <ProjectUpdatesBoard />
          <FollowUpSheet />
          <ProjectOnboardingDashboardSummary role="admin" />
          <TodayProjectTasks />
          <CodebaseOverview
            data={dashboard}
            loading={loadingStats}
            error={statsError}
          />
          <ProjectStatusBoard />
          <AdminProjectUploadProductivity />
          <DailyWorkReportCard />
          <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-purple-600" />
                      The 4 Pillars of ECURVE Expertise
                    </h2>
                    <p className="text-xs text-slate-500">
                      Core specialized verticals driving continuous
                      organizational growth and client excellence
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200 self-start sm:self-auto">
                    Core Specializations
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {corePillars.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={idx}
                        className={`group bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col justify-between hover:border-slate-300 hover:shadow-xl transition-all duration-300 ${pillar.glow} relative overflow-hidden`}
                      >
                        <div
                          className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${pillar.gradient}`}
                        />

                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div
                              className={`p-3 rounded-2xl border ${pillar.accent} group-hover:scale-110 transition-transform duration-300`}
                            >
                              <Icon className="h-6 w-6" />
                            </div>
                            <span className="text-xs font-black font-mono px-2 py-1 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 flex items-center gap-1">
                              <ArrowUpRight className="h-3 w-3 text-emerald-600" />
                              {pillar.growth}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                              {pillar.badge}
                            </span>
                            <h3 className="text-base font-bold text-slate-900 leading-snug">
                              {pillar.title}
                            </h3>
                            <p className="text-xs text-slate-500 leading-relaxed pt-1">
                              {pillar.desc}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-600">
                          <span>Specialization Lead</span>
                          <span className="text-slate-900 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 text-sky-600">
                            Active &bull; Scaling
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
