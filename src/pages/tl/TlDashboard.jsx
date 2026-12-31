import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import {
  getTrainerEmployeeProjectUploadProductivity,
  getTrainerProjectUploadProductivityEmployees,
} from "../../service/api/trainerService";
import ProjectOnboardingDashboardSummary from "../../components/ProjectOnboardingSummary";
import AbsentTodaySummary from "../../components/AbsentTodaySummary";
import TrainerAttendancePunch from "../../components/TrainerAttendancePunch";
import PendingTaskUploads from "../../components/PendingTaskUploads";
import ClientPromisesBoard from "../../components/ClientPromisesBoard";
import DailyWorkReportCard from "../../components/DailyWorkReportCard";
import SubtaskBoard from "../../components/SubtaskBoard";
import MySubtasks from "../../components/MySubtasks";
import MyAttendance from "../../components/MyAttendance";
import MyDocuments from "../../components/MyDocuments";
import ProjectUpdatesBoard from "../../components/ProjectUpdatesBoard";
import FollowUpSheet from "../../components/FollowUpSheet";
import AdminProjectUploadProductivity from "../admin/AdminProjectUploadProductivity";

const TlDashboard = () => {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar role="trainer" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title="Trainer Dashboard" role="trainer" />
        <main className="flex-1 space-y-6 overflow-y-auto p-6 sm:p-8">
          <ClientPromisesBoard
            role="trainer"
            title="Client Promises to Assign"
            subtitle="Pending promises made to active clients. Assign them to an employee."
            compact
          />
          <FollowUpSheet />
          <TrainerAttendancePunch />
          <SubtaskBoard canAssign />
          <MySubtasks />
          <MyAttendance />
          <MyDocuments />
          <ProjectUpdatesBoard />
          <DailyWorkReportCard />
          <PendingTaskUploads />
          <ProjectOnboardingDashboardSummary role="trainer" />
          <AbsentTodaySummary />
          <AdminProjectUploadProductivity
            getEmployees={getTrainerProjectUploadProductivityEmployees}
            getEmployee={getTrainerEmployeeProjectUploadProductivity}
          />
        </main>
      </div>
    </div>
  );
};

export default TlDashboard;
