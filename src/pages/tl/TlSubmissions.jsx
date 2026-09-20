import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { FileCheck2, Calendar } from "lucide-react";

const TlSubmissions = () => {
  const [submissions] = useState([
    {
      id: "sub1",
      employeeName: "Aman Gupta",
      projectName: "E-Commerce App Redesign",
      whatDone:
        "Payment gateway integration completed and Razorpay sandbox credentials tested successfully.",
      submittedAt: "Today, 5:30 PM",
    },
    {
      id: "sub2",
      employeeName: "Rohan Sharma",
      projectName: "ERP Portal Leave & Task Module",
      whatDone:
        "Completed UI components for leave approval cards and sidebar navigation states.",
      submittedAt: "Today, 4:15 PM",
    },
    {
      id: "sub3",
      employeeName: "Vikas Patel",
      projectName: "E-Commerce App Redesign",
      whatDone:
        "Fixed product filter bug and added skeleton loaders for checkout screen.",
      submittedAt: "Today, 3:45 PM",
    },
  ]);

  return (
    <div className="min-h-screen bg-white flex">
      <Sidebar role="trainer" />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title="Employee Task Updates" role="trainer" />
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-emerald-600" /> Daily Proof of
              Work Logs
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {submissions.map((sub) => (
                <div key={sub.id} className="py-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-800 text-sm">
                      {sub.employeeName} &mdash;{" "}
                      <span className="text-emerald-600">
                        {sub.projectName}
                      </span>
                    </p>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {sub.submittedAt}
                    </span>
                  </div>
                  <p className="text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 leading-relaxed">
                    {sub.whatDone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TlSubmissions;
