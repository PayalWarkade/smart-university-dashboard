import { useEffect, useState } from "react";

import {
  GraduationCap,
  CalendarCheck,
  BookOpen,
  TrendingUp,
  Bell,
  ShieldCheck,
  Calculator,
} from "lucide-react";

import { Link } from "react-router-dom";

import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import api, { extractErrorMessage } from "../services/api";

function StudentDashboard() {
  const { profile } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);

      try {
        const res = await api.get("/api/analytics/student-dashboard");

        if (active) {
          setData(res.data);
        }
      } catch (err) {
        if (active) {
          setError(
            extractErrorMessage(
              err,
              "Failed to load student dashboard."
            )
          );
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
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
        Loading student dashboard...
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

  const subjectAttendance = data?.subject_attendance ?? [];
  const notices = data?.recent_announcements ?? [];
  const riskLevel = data?.risk_level ?? "Low";

  return (
    <div className="space-y-6">

      {/* Welcome Section */}

      <div className="bg-[#EDE7FA] rounded-2xl p-7">
        <p className="text-[#7C5CC4] text-sm font-medium">
          STUDENT PORTAL
        </p>

        <h1 className="text-3xl font-bold text-[#242238] mt-2">
          Welcome, {profile?.full_name || "Student"}!
        </h1>

        <p className="text-[#8B879D] mt-2">
          Track your attendance, academic performance
          and university updates.
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="My Attendance"
          value={`${data?.attendance_percentage ?? 0}%`}
          icon={CalendarCheck}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Current semester"
        />

        <StatCard
          title="Current CGPA"
          value={Number(data?.cgpa ?? 0).toFixed(2)}
          icon={GraduationCap}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Academic performance"
        />

        <StatCard
          title="Enrolled Subjects"
          value={data?.enrolled_subjects_count ?? 0}
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Current semester"
        />

        <StatCard
          title="Academic Risk"
          value={riskLevel}
          icon={ShieldCheck}
          color={
            riskLevel === "High"
              ? "#DC2626"
              : riskLevel === "Medium"
              ? "#D97706"
              : "#16A34A"
          }
          bgColor={
            riskLevel === "High"
              ? "#FEE2E2"
              : riskLevel === "Medium"
              ? "#FEF3C7"
              : "#DCFCE7"
          }
          description="Current risk status"
        />

      </div>

      {/* Attendance Planner Card */}

      <Link
        to="/student/attendance-planner"
        className="block bg-white border border-[#EEEAF5] rounded-2xl p-6 hover:border-[#9274D1] hover:shadow-md transition-all group"
      >
        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-4">

            <div className="bg-[#EDE7FA] text-[#7C5CC4] p-4 rounded-xl">
              <Calculator size={27} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#242238] group-hover:text-[#7C5CC4]">
                Attendance Planner
              </h2>

              <p className="text-sm text-[#8B879D] mt-1">
                Manage your attendance smartly
              </p>
            </div>

          </div>

          <span className="text-[#7C5CC4] text-xl">
            →
          </span>

        </div>
      </Link>

      {/* Academic Performance */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Subject-wise Attendance */}

        <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="text-[#7C5CC4]" />

            <h2 className="text-lg font-semibold">
              Subject-wise Attendance
            </h2>
          </div>

          {subjectAttendance.map((subject) => (

            <div key={subject.subject_id} className="mb-5">

              <div className="flex justify-between text-sm mb-2">
                <span>{subject.subject_name}</span>

                <span className="font-semibold">
                  {subject.attendance}%
                </span>
              </div>

              <div className="h-2 bg-[#F0EDF7] rounded-full">

                <div
                  className="h-2 bg-[#9274D1] rounded-full"
                  style={{
                    width: `${subject.attendance}%`,
                  }}
                />

              </div>

            </div>

          ))}

          {subjectAttendance.length === 0 && (
            <p className="text-sm text-[#8B879D]">
              No subject attendance records yet.
            </p>
          )}

        </div>

        {/* Announcements */}

        <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

          <div className="flex items-center gap-3 mb-6">
            <Bell className="text-[#7C5CC4]" />

            <h2 className="text-lg font-semibold">
              Recent Announcements
            </h2>
          </div>

          {notices.map((notice) => (

            <div
              key={notice.id}
              className="bg-[#F8F7FC] rounded-xl p-4 mb-4"
            >
              <h3 className="font-semibold text-[#242238]">
                {notice.title}
              </h3>

              <p className="text-sm text-[#8B879D] mt-1">
                {notice.description}
              </p>
            </div>

          ))}

          {notices.length === 0 && (
            <p className="text-sm text-[#8B879D]">
              No recent announcements.
            </p>
          )}

        </div>

      </div>

    </div>
  );
}

export default StudentDashboard;