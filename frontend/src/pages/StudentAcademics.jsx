import { useEffect, useState } from "react";
import {
  GraduationCap,
  TrendingUp,
  BookOpen,
  ClipboardCheck,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";
import api, { extractErrorMessage } from "../services/api";

function StudentAcademics() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadMarks() {
      setLoading(true);
      try {
        const res = await api.get("/api/marks/me");
        if (active) setOverview(res.data);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load academic records."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMarks();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
        Loading academic results...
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

  const records = overview?.records ?? [];
  const cgpa = Number(overview?.cgpa ?? 0).toFixed(2);
  const averageMarks = Number(overview?.average_percentage ?? 0).toFixed(1);
  const subjectsCount = overview?.subjects_count ?? 0;
  const backlogs = overview?.active_backlogs ?? 0;

  const chartData = records.map((item) => ({
    subject: item.subject_code,
    percentage: item.percentage,
  }));

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          My Academics
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Track your academic performance and examination results.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Current CGPA"
          value={cgpa}
          icon={GraduationCap}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Cumulative performance"
        />

        <StatCard
          title="Average Marks"
          value={`${averageMarks}%`}
          icon={TrendingUp}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Across evaluated exams"
        />

        <StatCard
          title="Evaluated Subjects"
          value={subjectsCount}
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Subjects with marks"
        />

        <StatCard
          title="Active Backlogs"
          value={backlogs}
          icon={ClipboardCheck}
          color={backlogs > 0 ? "#DC2626" : "#16A34A"}
          bgColor={backlogs > 0 ? "#FEE2E2" : "#DCFCE7"}
          description="Subjects below 40%"
        />

      </div>

      {/* Subject Performance Chart */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold text-[#242238]">
          Subject-wise Performance
        </h2>

        <p className="text-sm text-[#8B879D] mt-1 mb-6">
          Percentage scores across recorded assessments
        </p>

        {chartData.length === 0 ? (
          <p className="text-sm text-[#8B879D] py-8 text-center">
            No marks recorded yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEEAF5" />
              <XAxis dataKey="subject" tick={{ fill: "#8B879D", fontSize: 12 }} />
              <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "#8B879D", fontSize: 12 }} />
              <Tooltip formatter={(value) => [`${value}%`, "Score"]} />
              <Bar dataKey="percentage" fill="#7C5CC4" radius={[8, 8, 0, 0]} maxBarSize={55} />
            </BarChart>
          </ResponsiveContainer>
        )}

      </div>

      {/* Exam-wise Results */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold mb-6">
          Exam-wise Marks
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Subject</th>
                <th className="p-4">Exam</th>
                <th className="p-4">Marks Obtained</th>
                <th className="p-4">Percentage</th>
                <th className="p-4">Grade</th>
                <th className="p-4">Status</th>
              </tr>

            </thead>

            <tbody>

              {records.map((record) => (

                <tr
                  key={record.id}
                  className="border-b border-[#EEEAF5] hover:bg-[#F8F7FC]"
                >

                  <td className="p-4 font-medium">
                    {record.subject_name} ({record.subject_code})
                  </td>

                  <td className="p-4 text-[#77738B]">
                    {record.exam_type}
                  </td>

                  <td className="p-4">
                    {record.obtained_marks}/{record.total_marks}
                  </td>

                  <td className="p-4">
                    {Number(record.percentage).toFixed(1)}%
                  </td>

                  <td className="p-4">

                    <span className="bg-[#EDE7FA] text-[#7C5CC4] px-3 py-1 rounded-full text-xs font-semibold">
                      {record.grade}
                    </span>

                  </td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        record.status === "Pass"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {record.status}
                    </span>

                  </td>

                </tr>

              ))}

              {records.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#8B879D]">
                    No exam marks available yet.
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

export default StudentAcademics;
