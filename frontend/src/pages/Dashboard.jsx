import { useEffect, useState } from "react";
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
import api, { extractErrorMessage } from "../services/api";

function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");
      try {
        const [analyticsRes, studentsRes] = await Promise.all([
          api.get("/api/analytics/overview"),
          api.get("/api/students"),
        ]);
        if (active) {
          setAnalytics(analyticsRes.data);
          setStudents(studentsRes.data);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load dashboard data."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mt-8 bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
        Loading university dashboard metrics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 bg-[#FCE7EB] text-[#C54F6C] rounded-2xl p-5 text-sm">
        {error}
      </div>
    );
  }

  const statistics = [
    {
      title: "Total Students",
      value: (analytics?.total_students ?? 0).toLocaleString(),
      icon: Users,
      color: "#7C5CC4",
      bgColor: "#EDE7FA",
      description: "Across all departments",
    },
    {
      title: "Average Attendance",
      value: `${analytics?.average_attendance ?? 0}%`,
      icon: CalendarCheck,
      color: "#168B73",
      bgColor: "#E2F5ED",
      description: "Current semester",
    },
    {
      title: "Average CGPA",
      value: Number(analytics?.average_cgpa ?? 0).toFixed(2),
      icon: GraduationCap,
      color: "#5478C8",
      bgColor: "#E7EEFC",
      description: "Overall academic performance",
    },
    {
      title: "At-risk Students",
      value: String(analytics?.at_risk_students ?? 0),
      icon: TriangleAlert,
      color: "#D97706",
      bgColor: "#FFF1DB",
      description: "Require academic attention",
    },
  ];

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
          <AttendanceChart data={analytics?.attendance_trends ?? []} />
        </div>

        <div className="xl:col-span-2 min-w-0">
          <RiskChart data={analytics?.risk_distribution ?? []} />
        </div>

      </div>

      {/* Department Performance */}
      <DepartmentChart data={analytics?.department_metrics ?? []} />

      {/* Recent Student Records */}
      <RecentStudents students={students} />

    </div>
  );
}

export default Dashboard;
