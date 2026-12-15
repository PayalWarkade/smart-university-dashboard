import { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  CalendarCheck,
  AlertTriangle,
  GraduationCap,
  ClipboardList,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import api, { extractErrorMessage } from "../services/api";

function FacultyDashboard() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      try {
        const res = await api.get("/api/analytics/faculty-dashboard");
        if (active) setData(res.data);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load faculty dashboard."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
        Loading faculty portal...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-2xl p-5 text-sm">
        {error}
      </div>
    );
  }

  const subjects = data?.subjects ?? [];
  const atRiskStudents = data?.at_risk_students ?? [];

  return (
    <div className="space-y-6">

      {/* Welcome Section */}
      <div className="bg-[#EDE7FA] rounded-2xl p-7">

        <p className="text-[#7C5CC4] text-sm font-medium">
          FACULTY PORTAL
        </p>

        <h1 className="text-3xl font-bold text-[#242238] mt-2">
          Welcome, {profile?.full_name || "Faculty"}!
        </h1>

        <p className="text-[#8B879D] mt-2">
          Manage your classes, monitor student performance
          and track academic progress.
        </p>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Assigned Students"
          value={data?.assigned_students_count ?? 0}
          icon={Users}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Across assigned classes"
        />

        <StatCard
          title="Assigned Subjects"
          value={data?.assigned_subjects_count ?? 0}
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Current semester"
        />

        <StatCard
          title="Average Attendance"
          value={`${data?.average_attendance ?? 0}%`}
          icon={CalendarCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Assigned classes"
        />

        <StatCard
          title="At-Risk Students"
          value={data?.at_risk_count ?? 0}
          icon={AlertTriangle}
          color="#DC2626"
          bgColor="#FEE2E2"
          description="Require attention"
        />

      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {[
          {
            title: "Manage Attendance",
            description: "Record and update student attendance",
            icon: CalendarCheck,
            path: "/attendance",
          },
          {
            title: "Update Marks",
            description: "Enter and manage student marks",
            icon: ClipboardList,
            path: "/marks-management",
          },
          {
            title: "Risk Analysis",
            description: "Identify students requiring support",
            icon: AlertTriangle,
            path: "/risk-prediction",
          },
        ].map((action) => (

          <Link
            key={action.title}
            to={action.path}
            className="bg-white border border-[#EEEAF5]
            rounded-2xl p-5 hover:border-[#9274D1]
            hover:shadow-sm transition-all"
          >

            <div className="flex justify-between items-center">

              <div className="bg-[#EDE7FA] p-3 rounded-xl">
                <action.icon
                  size={22}
                  className="text-[#7C5CC4]"
                />
              </div>

              <ArrowRight
                size={18}
                className="text-[#8B879D]"
              />

            </div>

            <h3 className="font-semibold text-[#242238] mt-4">
              {action.title}
            </h3>

            <p className="text-sm text-[#8B879D] mt-1">
              {action.description}
            </p>

          </Link>

        ))}

      </div>

      {/* Assigned Subjects */}
      <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

        <div className="flex items-center gap-3 mb-6">

          <BookOpen className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            My Assigned Subjects
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {subjects.map((subject) => (

            <div
              key={subject.id}
              className="bg-[#F8F7FC] rounded-xl p-5"
            >

              <h3 className="font-semibold text-[#242238]">
                {subject.subject_name}
              </h3>

              <p className="text-sm text-[#8B879D] mt-1">
                {subject.subject_code} | Semester {subject.semester} ({subject.department_code})
              </p>

              <div className="flex items-center gap-2 mt-4 text-sm">

                <Users size={16} className="text-[#7C5CC4]" />

                {subject.enrolled_students_count} Students

              </div>

              <div className="flex justify-between text-sm mt-4 mb-2">

                <span>Average Attendance</span>

                <span className="font-semibold">
                  {subject.average_attendance}%
                </span>

              </div>

              <div className="h-2 bg-[#E8E2F2] rounded-full">

                <div
                  className="h-2 bg-[#9274D1] rounded-full"
                  style={{
                    width: `${subject.average_attendance}%`,
                  }}
                />

              </div>

            </div>

          ))}

          {subjects.length === 0 && (
            <p className="text-sm text-[#8B879D]">
              No subjects assigned yet.
            </p>
          )}

        </div>

      </div>

      {/* At-Risk Students */}
      <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

        <div className="flex items-center gap-3 mb-6">

          <GraduationCap className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            Students Requiring Attention
          </h2>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Enrollment ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Attendance</th>
                <th className="p-4">CGPA</th>
                <th className="p-4">Risk Level</th>
              </tr>

            </thead>

            <tbody>

              {atRiskStudents.map((student) => (

                <tr
                  key={student.id}
                  className="border-b border-[#EEEAF5]"
                >

                  <td className="p-4">{student.enrollment_number}</td>

                  <td className="p-4 font-medium">
                    {student.full_name}
                  </td>

                  <td className="p-4">
                    {student.attendance_percentage}%
                  </td>

                  <td className="p-4">{Number(student.cgpa).toFixed(2)}</td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        student.risk_level === "High"
                          ? "bg-red-100 text-red-600"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {student.risk_level}
                    </span>

                  </td>

                </tr>

              ))}

              {atRiskStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#8B879D]">
                    No at-risk students in your assigned classes.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default FacultyDashboard;
