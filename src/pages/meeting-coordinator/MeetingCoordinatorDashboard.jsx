import MySubtasks from "../../components/MySubtasks";
import MyAttendance from "../../components/MyAttendance";
import MyDocuments from "../../components/MyDocuments";
import ClientPromisesBoard from "../../components/ClientPromisesBoard";
import FollowUpSheet from "../../components/FollowUpSheet";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
const MeetingCoordinatorDashboard = () => (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar role="meeting_coordinator" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Dashboard" role="meeting_coordinator" />
        <main className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-8">
          <MySubtasks />
          <MyAttendance />
          <MyDocuments />
          <ClientPromisesBoard
            role="coordinator"
            title="Active Client Promises"
            compact
          />
          <FollowUpSheet canAdd />
        </main>
      </div>
    </div>
);

export default MeetingCoordinatorDashboard;
