import {
  GraduationCap,
  TrendingUp,
  BookOpen,
  ClipboardCheck,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";

function StudentAcademics() {

  // Sample academic records

  const subjects = [
    {
      name: "Machine Learning",
      marks: 85,
      total: 100,
      grade: "A",
      status: "Pass",
    },
    {
      name: "Operating Systems",
      marks: 78,
      total: 100,
      grade: "B+",
      status: "Pass",
    },
    {
      name: "Database Management",
      marks: 92,
      total: 100,
      grade: "A+",
      status: "Pass",
    },
    {
      name: "Computer Networks",
      marks: 68,
      total: 100,
      grade: "B",
      status: "Pass",
    },
    {
      name: "Theory of Computation",
      marks: 75,
      total: 100,
      grade: "B+",
      status: "Pass",
    },
  ];

  // Semester-wise SGPA

  const semesterPerformance = [
    { semester: "Sem 1", sgpa: 7.4 },
    { semester: "Sem 2", sgpa: 8.0 },
    { semester: "Sem 3", sgpa: 8.2 },
    { semester: "Sem 4", sgpa: 8.6 },
  ];

  // Calculate average marks

  const totalMarks = subjects.reduce(
    (sum, subject) => sum + subject.marks,
    0
  );

  const maximumMarks = subjects.reduce(
    (sum, subject) => sum + subject.total,
    0
  );

  const averageMarks =
    maximumMarks > 0
      ? (totalMarks / maximumMarks) * 100
      : 0;

  const backlogs = subjects.filter(
    (subject) => subject.status === "Fail"
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          My Academics
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Track your academic performance and semester results.
        </p>
      </div>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Current CGPA"
          value="8.20"
          icon={GraduationCap}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Cumulative performance"
        />

        <StatCard
          title="Average Marks"
          value={`${averageMarks.toFixed(1)}%`}
          icon={TrendingUp}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Current semester"
        />

        <StatCard
          title="Subjects"
          value={subjects.length}
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Enrolled subjects"
        />

        <StatCard
          title="Active Backlogs"
          value={backlogs}
          icon={ClipboardCheck}
          color={backlogs > 0 ? "#DC2626" : "#16A34A"}
          bgColor={backlogs > 0 ? "#FEE2E2" : "#DCFCE7"}
          description="Sample current-semester records"
        />

      </div>

      {/* Semester Performance Chart */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold text-[#242238]">
          Semester-wise Performance
        </h2>

        <p className="text-sm text-[#8B879D] mt-1 mb-6">
          Your SGPA progress across completed semesters
        </p>

        <ResponsiveContainer width="100%" height={280}>

          <AreaChart data={semesterPerformance}>

            <defs>
              <linearGradient
                id="sgpaGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#A78BFA"
                  stopOpacity={0.5}
                />

                <stop
                  offset="95%"
                  stopColor="#A78BFA"
                  stopOpacity={0.05}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#EEEAF5"
            />

            <XAxis
              dataKey="semester"
              tick={{ fill: "#8B879D", fontSize: 12 }}
            />

            <YAxis
              domain={[0, 10]}
              tick={{ fill: "#8B879D", fontSize: 12 }}
            />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="sgpa"
              name="SGPA"
              stroke="#7C5CC4"
              strokeWidth={3}
              fill="url(#sgpaGradient)"
              dot={{ r: 5, fill: "#7C5CC4" }}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

      {/* Subject-wise Results */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold mb-6">
          Subject-wise Results
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Subject</th>
                <th className="p-4">Marks Obtained</th>
                <th className="p-4">Percentage</th>
                <th className="p-4">Grade</th>
                <th className="p-4">Status</th>
              </tr>

            </thead>

            <tbody>

              {subjects.map((subject) => (

                <tr
                  key={subject.name}
                  className="border-b border-[#EEEAF5] hover:bg-[#F8F7FC]"
                >

                  <td className="p-4 font-medium">
                    {subject.name}
                  </td>

                  <td className="p-4">
                    {subject.marks}/{subject.total}
                  </td>

                  <td className="p-4">
                    {(
                      (subject.marks / subject.total) *
                      100
                    ).toFixed(1)}%
                  </td>

                  <td className="p-4">

                    <span className="bg-[#EDE7FA] text-[#7C5CC4] px-3 py-1 rounded-full text-xs font-semibold">
                      {subject.grade}
                    </span>

                  </td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        subject.status === "Pass"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {subject.status}
                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default StudentAcademics;