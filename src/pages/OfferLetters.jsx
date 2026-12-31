import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import OfferLetterPanel from "../components/OfferLetterPanel";

const OfferLetters = () => {
  const user = JSON.parse(localStorage.getItem("admin_user") || "{}");
  const role = String(user?.role || "admin").toLowerCase();
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role={role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Offer Letters" role={role} />
        <main className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8">
          <OfferLetterPanel />
        </main>
      </div>
    </div>
  );
};

export default OfferLetters;
