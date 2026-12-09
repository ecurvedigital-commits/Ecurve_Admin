import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import ClientPromisesBoard from "../../components/ClientPromisesBoard";

const TlClientPromises = () => (
  <div className="flex h-screen overflow-hidden bg-slate-50">
    <Sidebar role="trainer" />
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      <Topbar title="Client Promises" role="trainer" />
      <main className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <ClientPromisesBoard
          role="trainer"
          title="Client promises to assign"
          subtitle="Assign pending client promises to employees (or take one yourself) and track completion."
        />
      </main>
    </div>
  </div>
);

export default TlClientPromises;
