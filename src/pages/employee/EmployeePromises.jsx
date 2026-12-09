import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import ClientPromisesBoard from "../../components/ClientPromisesBoard";

const EmployeePromises = () => (
  <div className="flex h-screen overflow-hidden bg-slate-50">
    <Sidebar role="employee" />
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      <Topbar title="My Client Promises" role="employee" />
      <main className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <ClientPromisesBoard
          role="employee"
          title="Promises assigned to me"
          subtitle="Fulfil these as soon as possible and mark each day done."
        />
      </main>
    </div>
  </div>
);

export default EmployeePromises;
