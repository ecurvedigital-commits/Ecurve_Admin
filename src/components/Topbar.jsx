import { Bell, Search } from "lucide-react";

const Topbar = ({ title, role: propRole }) => {
  const user = JSON.parse(localStorage.getItem("admin_user") || "{}");
  const userName = user?.name || "Harshit";
  const userRole = propRole || user?.role || "trainer";
  const userDesignation =
    user?.designation ||
    (userRole === "trainer" ? "Senior Technical Trainer" : userRole);
  const userPhoto = user?.profilePhoto;

  const avatarGradient =
    userRole === "admin"
      ? "from-sky-500 to-blue-600"
      : userRole === "hr"
        ? "from-purple-500 to-indigo-600"
        : "from-emerald-500 to-teal-600";

  return (
    <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-bold text-slate-900">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search here..."
            className="pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 w-64"
          />
        </div>

        <button className="h-9 w-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 relative cursor-pointer">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500" />
        </button>

        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          {userPhoto ? (
            <img
              src={userPhoto}
              alt={userName}
              className="h-9 w-9 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0"
            />
          ) : (
            <div
              className={`h-9 w-9 rounded-xl bg-gradient-to-tr ${avatarGradient} flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm shrink-0`}
            >
              {userName.slice(0, 2)}
            </div>
          )}

          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-800">{userName}</p>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">
              {userDesignation}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
