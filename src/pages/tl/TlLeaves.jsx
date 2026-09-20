import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { CheckCircle, XCircle, CalendarDays } from "lucide-react";

const TlLeaves = () => {
  const [leaves, setLeaves] = useState([
    {
      id: 1,
      name: "Aman Gupta",
      designation: "Full Stack Developer",
      leaveType: "Casual Leave",
      dates: "24 Sep - 25 Sep",
      days: 2,
      reason: "Urgent family event",
      status: "pending",
    },
    {
      id: 2,
      name: "Rohan Sharma",
      designation: "UI/UX Designer",
      leaveType: "Sick Leave",
      dates: "23 Sep",
      days: 1,
      reason: "Viral fever",
      status: "pending",
    },
  ]);

  const handleAction = (id, newStatus) => {
    setLeaves(
      leaves.map((l) => (l.id === id ? { ...l, status: newStatus } : l)),
    );
  };

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar role="trainer" />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Leave Approvals" role="trainer" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">
              Pending Leave Applications
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {leaves.map((req) => (
                <div
                  key={req.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">
                        {req.name}
                      </span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                        {req.designation}
                      </span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md font-bold">
                        {req.leaveType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {req.dates} ({req.days} Day{req.days > 1 ? "s" : ""})
                      </span>
                    </p>
                    <p className="text-xs italic text-slate-500">
                      "{req.reason}"
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {req.status === "pending" ? (
                      <>
                        <button
                          onClick={() => handleAction(req.id, "approved")}
                          className="flex items-center gap-1 px-3.5 py-2 bg-emerald-50 text-emerald-600 font-bold rounded-xl border border-emerald-100 hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleAction(req.id, "rejected")}
                          className="flex items-center gap-1 px-3.5 py-2 bg-rose-50 text-rose-600 font-bold rounded-xl border border-rose-100 hover:bg-rose-100 transition cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    ) : (
                      <span
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl uppercase border ${
                          req.status === "approved"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-rose-50 text-rose-600 border-rose-100"
                        }`}
                      >
                        {req.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TlLeaves;
