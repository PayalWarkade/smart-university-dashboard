import {
  Users,
  CalendarCheck,
  GraduationCap,
  TriangleAlert,
} from "lucide-react";

import StatCard from "../components/StatCard";
import AttendanceChart from "../components/AttendanceChart";
import RiskChart from "../components/RiskChart";
import DepartmentChart from "../components/DepartmentChart";
import RecentStudents from "../components/RecentStudents";

const statistics = [
  {
    title: "Total Students",
    value: "1,250",
    icon: Users,
    color: "#7C5CC4",
    bgColor: "#EDE7FA",
    description: "Across all departments",
  },
  {
    title: "Average Attendance",
    value: "84.6%",
    icon: CalendarCheck,
    color: "#168B73",
    bgColor: "#E2F5ED",
    description: "Current semester",
  },
  {
    title: "Average CGPA",
    value: "7.82",
    icon: GraduationCap,
    color: "#5478C8",
    bgColor: "#E7EEFC",
    description: "Overall academic performance",
  },
  {
    title: "At-risk Students",
    value: "48",
    icon: TriangleAlert,
    color: "#D97706",
    bgColor: "#FFF1DB",
    description: "Require academic attention",
  },
];


function Dashboard() {
  return (
    <div className="mt-8 space-y-6">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2
                      xl:grid-cols-4 gap-5">

        {statistics.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}

      </div>

      {/* Attendance and Risk Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        <div className="xl:col-span-3 min-w-0">
          <AttendanceChart />
        </div>

        <div className="xl:col-span-2 min-w-0">
          <RiskChart />
        </div>

      </div>

      {/* Department Performance */}
      <DepartmentChart />

      {/* Recent Student Records */}
      <RecentStudents />

    </div>
  );
}

export default Dashboard;