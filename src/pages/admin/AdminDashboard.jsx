import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  ShieldCheck,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Phone,
  Building,
  TrendingUp,
  Sparkles,
  Rocket,
  Target,
  Zap,
  Award,
  Globe,
  ArrowUpRight,
  Code2,
  Megaphone,
  Share2,
  Palette,
} from "lucide-react";
import { getAdminDashboardData } from "../../service/api/dashboard";

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await getAdminDashboardData();
      if (res?.success) {
        setDashboardData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const adminProfile =
    dashboardData?.profile ||
    JSON.parse(localStorage.getItem("admin_user") || "{}");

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
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="h-7 w-7 animate-spin text-sky-500" />
              <span className="text-xs">Loading dashboard...</span>
            </div>
          ) : (
            <>
              <div className="w-full bg-gradient-to-r from-sky-50/80 via-white to-emerald-50/60 border border-sky-100 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {adminProfile?.profilePhoto ? (
                    <img
                      src={adminProfile.profilePhoto}
                      alt={adminProfile.name}
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-white shadow-md shadow-sky-500/20"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/25">
                      <ShieldCheck className="h-7 w-7" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase font-bold text-sky-600 tracking-wider">
                        {adminProfile?.role || "Admin"} Authority Active
                      </span>
                      <span className="text-[11px] text-slate-400">
                        &bull;{" "}
                        {adminProfile?.designation || "System Administrator"}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                      Welcome, {adminProfile?.name || "Super Admin"}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                      <span>{adminProfile?.email}</span>
                      {adminProfile?.phone && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>+91 {adminProfile.phone}</span>
                        </span>
                      )}
                      {adminProfile?.department && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Building className="h-3 w-3 text-slate-400" />
                          <span>{adminProfile.department}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={fetchDashboard}
                    className="p-2.5 rounded-xl border border-slate-200 hover:bg-white text-slate-500 hover:text-sky-600 transition-colors cursor-pointer shadow-2xs"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Live Database Connected</span>
                  </span>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 sm:p-10 text-white shadow-2xl border border-slate-800">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl pointer-events-none animate-pulse" />
                <div className="absolute bottom-0 left-1/3 -mb-10 h-72 w-72 rounded-full bg-purple-500/15 blur-3xl pointer-events-none animate-pulse" />

                <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                  <div className="space-y-4 max-w-xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-sky-300 text-xs font-bold tracking-wide">
                      <Sparkles className="h-3.5 w-3.5 animate-spin text-amber-300" />
                      <span>ECURVE DIGITAL ECOSYSTEM</span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                      Scaling Brands Through High-Impact Tech & Targeted Ads
                    </h1>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      ECURVE is powered by 4 formidable powerhouses: specialized
                      Google Ads performance, aggressive Meta Ads scaling,
                      robust full-stack software development, and premier UI/UX
                      graphic design.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl backdrop-blur-xs">
                        <Rocket className="h-4 w-4 text-emerald-400 animate-bounce" />
                        <span className="text-xs font-bold text-white">
                          99.8% Campaign Success
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl backdrop-blur-xs">
                        <TrendingUp className="h-4 w-4 text-sky-400" />
                        <span className="text-xs font-bold text-white">
                          +155% Quarterly Growth
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full lg:w-auto grid grid-cols-2 gap-3.5 shrink-0">
                    <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col items-center justify-center text-center space-y-1 hover:bg-white/15 transition-all group">
                      <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-300 group-hover:scale-110 transition-transform">
                        <Target className="h-5 w-5" />
                      </div>
                      <span className="text-2xl font-black text-white font-mono">
                        10x
                      </span>
                      <span className="text-[11px] text-slate-300 font-medium">
                        ROAS Driven
                      </span>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col items-center justify-center text-center space-y-1 hover:bg-white/15 transition-all group">
                      <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 group-hover:scale-110 transition-transform">
                        <Zap className="h-5 w-5" />
                      </div>
                      <span className="text-2xl font-black text-emerald-400 font-mono">
                        24/7
                      </span>
                      <span className="text-[11px] text-slate-300 font-medium">
                        Sprint Delivery
                      </span>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col items-center justify-center text-center space-y-1 hover:bg-white/15 transition-all group">
                      <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 group-hover:scale-110 transition-transform">
                        <Globe className="h-5 w-5" />
                      </div>
                      <span className="text-2xl font-black text-purple-300 font-mono">
                        Global
                      </span>
                      <span className="text-[11px] text-slate-300 font-medium">
                        Clients Retained
                      </span>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-col items-center justify-center text-center space-y-1 hover:bg-white/15 transition-all group">
                      <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 group-hover:scale-110 transition-transform">
                        <Award className="h-5 w-5" />
                      </div>
                      <span className="text-2xl font-black text-amber-300 font-mono">
                        Tier-1
                      </span>
                      <span className="text-[11px] text-slate-300 font-medium">
                        Agency Rank
                      </span>
                    </div>
                  </div>
                </div>
              </div>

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

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Ecurve Organizational Growth Matrix
                        </h3>
                        <p className="text-xs text-slate-500">
                          Performance telemetry across all core specialized
                          pillars
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
                      <ArrowUpRight className="h-3.5 w-3.5" /> High Momentum
                    </span>
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        title: "Google Ads (Performance & Search Revenue)",
                        growth: "+95%",
                        metric: "Peak Traction",
                        bar: "w-[95%]",
                        gradient: "from-sky-500 to-blue-600",
                      },
                      {
                        title: "Meta Ads (High-Conversion Lead Funnels)",
                        growth: "+92%",
                        metric: "Rapid Scaling",
                        bar: "w-[92%]",
                        gradient: "from-blue-600 to-indigo-600",
                      },
                      {
                        title: "Web & ERP Full-Stack Development Velocity",
                        growth: "+98%",
                        metric: "Fastest Delivery",
                        bar: "w-[98%]",
                        gradient: "from-emerald-500 to-teal-600",
                      },
                      {
                        title: "Graphic Design, Ad Creatives & UI/UX Retention",
                        growth: "+90%",
                        metric: "Market Leading",
                        bar: "w-[90%]",
                        gradient: "from-pink-500 to-rose-600",
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="space-y-1.5 p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-sky-500" />
                            {item.title}
                          </span>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-[11px] text-slate-400 font-sans">
                              {item.metric}
                            </span>
                            <span className="text-slate-900 font-bold">
                              {item.growth}
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${item.gradient} rounded-full transition-all duration-1000 ${item.bar}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-b from-white to-slate-50 border border-slate-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="inline-flex p-3 rounded-2xl bg-indigo-50 text-indigo-600">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      Vision 2026 & Beyond
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      ECURVE is committed to revolutionizing modern business
                      technology with automated workflows, real-time metrics,
                      and flawless execution across digital advertising and
                      software engineering.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-slate-200/70">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 text-xs shadow-2xs">
                      <span className="font-semibold text-slate-700">
                        Digital Ad Optimization
                      </span>
                      <span className="font-bold text-emerald-600">
                        Optimal (100%)
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 text-xs shadow-2xs">
                      <span className="font-semibold text-slate-700">
                        Dev & Design Synergy
                      </span>
                      <span className="font-bold text-purple-600">
                        High Velocity
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 text-xs shadow-2xs">
                      <span className="font-semibold text-slate-700">
                        Market Trajectory
                      </span>
                      <span className="font-bold text-sky-600">
                        Upward Trend
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
