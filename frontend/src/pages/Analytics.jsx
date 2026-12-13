import {
  Users,
  CalendarCheck,
  GraduationCap,
  TriangleAlert,
  TrendingUp,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import StatCard from "../components/StatCard";
import { students } from "../data/students";

function Analytics() {
  const totalStudents = students.length;

  // Average attendance
  const averageAttendance = totalStudents
    ? (
        students.reduce(
          (sum, student) => sum + student.attendance,
          0
        ) / totalStudents
      ).toFixed(1)
    : "0.0";

  // Average CGPA
  const averageCGPA = totalStudents
    ? (
        students.reduce(
          (sum, student) => sum + student.cgpa,
          0
        ) / totalStudents
      ).toFixed(2)
    : "0.00";

  // High-risk students
  const highRiskStudents = students.filter(
    (student) => student.risk === "High"
  ).length;

  const percentage = (count) =>
    totalStudents
      ? ((count / totalStudents) * 100).toFixed(1)
      : "0.0";

  const highRiskPercentage = percentage(highRiskStudents);

  // Unique departments
  const departments = [
    ...new Set(students.map((student) => student.department)),
  ];

  // Department-wise attendance
  const departmentData = departments.map((department) => {
    const records = students.filter(
      (student) => student.department === department
    );

    const average =
      records.reduce(
        (sum, student) => sum + student.attendance,
        0
      ) / records.length;

    return {
      department,
      attendance: Number(average.toFixed(1)),
    };
  });

  // Risk distribution
  const riskData = [
    {
      name: "Low Risk",
      value: students.filter(
        (student) => student.risk === "Low"
      ).length,
      color: "#75BDA5",
    },
    {
      name: "Medium Risk",
      value: students.filter(
        (student) => student.risk === "Medium"
      ).length,
      color: "#EBC47C",
    },
    {
      name: "High Risk",
      value: highRiskStudents,
      color: "#E69AAB",
    },
  ];

  // Academic distribution
  const academicData = [
    {
      name: "Excellent",
      value: students.filter(
        (student) => student.cgpa >= 8
      ).length,
      color: "#75BDA5",
    },
    {
      name: "Average",
      value: students.filter(
        (student) => student.cgpa >= 6 && student.cgpa < 8
      ).length,
      color: "#EBC47C",
    },
    {
      name: "Needs Improvement",
      value: students.filter(
        (student) => student.cgpa < 6
      ).length,
      color: "#E69AAB",
    },
  ];

  // Find best-performing department by attendance
  const bestDepartment = [...departmentData].sort(
    (a, b) => b.attendance - a.attendance
  )[0];

  const shortageStudents = students.filter(
    (student) => student.attendance < 75
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          University Analytics
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Data-driven insights into university performance.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2
                      xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Students"
          value={totalStudents}
          icon={Users}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Total analyzed records"
        />

        <StatCard
          title="Average Attendance"
          value={`${averageAttendance}%`}
          icon={CalendarCheck}
          color="#168B73"
          bgColor="#E2F5ED"
          description="Across all departments"
        />

        <StatCard
          title="Average CGPA"
          value={averageCGPA}
          icon={GraduationCap}
          color="#5478C8"
          bgColor="#E7EEFC"
          description="Overall academic performance"
        />

        <StatCard
          title="High Risk Rate"
          value={`${highRiskPercentage}%`}
          icon={TriangleAlert}
          color="#C54F6C"
          bgColor="#FCE7EB"
          description="Students classified as high risk"
        />

      </div>

      {/* Department Attendance Chart */}
      <div className="bg-white border border-[#EEEAF5]
                      rounded-2xl p-6">

        <h2 className="text-lg font-semibold text-[#242238]">
          Department-wise Attendance
        </h2>

        <p className="text-sm text-[#8B879D] mt-1 mb-6">
          Compare average attendance across departments.
        </p>

        <div className="w-full h-[300px]">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={departmentData}>

              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#EEEAF5"
              />

              <XAxis
                dataKey="department"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#8B879D" }}
              />

              <YAxis
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  `${value}%`,
                  "Average Attendance",
                ]}
                cursor={{ fill: "#F8F7FC" }}
              />

              <Bar
                dataKey="attendance"
                radius={[8, 8, 0, 0]}
                maxBarSize={60}
              >
                {departmentData.map((entry) => (
                  <Cell
                    key={entry.department}
                    fill={
                      entry.attendance >= 75
                        ? "#A78BFA"
                        : "#E69AAB"
                    }
                  />
                ))}
              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>
      </div>

      {/* Risk and Academic Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Risk Distribution */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6 min-w-0">

          <h2 className="text-lg font-semibold text-[#242238]">
            Risk Distribution
          </h2>

          <p className="text-sm text-[#8B879D] mt-1">
            Student academic risk categories
          </p>

          <div className="w-full h-[250px]">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {riskData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

          {/* Risk Legend */}
          <div className="space-y-3">

            {riskData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >

                <div className="flex items-center gap-2">

                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-sm text-[#77738B]">
                    {item.name}
                  </span>

                </div>

                <span className="text-sm font-semibold">
                  {item.value} students
                </span>

              </div>
            ))}

          </div>
        </div>

        {/* Academic Distribution */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <h2 className="text-lg font-semibold text-[#242238]">
            Academic Distribution
          </h2>

          <p className="text-sm text-[#8B879D] mt-1 mb-8">
            Students grouped by academic performance
          </p>

          <div className="space-y-8">

            {academicData.map((item) => (
              <div key={item.name}>

                <div className="flex items-center
                                justify-between mb-3">

                  <span className="text-sm font-medium">
                    {item.name}
                  </span>

                  <span className="text-sm text-[#77738B]">
                    {percentage(item.value)}%
                  </span>

                </div>

                <div className="w-full h-3 bg-[#EEEAF5]
                                rounded-full overflow-hidden">

                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage(item.value)}%`,
                      backgroundColor: item.color,
                    }}
                  />

                </div>

                <p className="text-xs text-[#8B879D] mt-2">
                  {item.value} students
                </p>

              </div>
            ))}

          </div>
        </div>

      </div>

      {/* Key Insights */}
      <div className="bg-white border border-[#EEEAF5]
                      rounded-2xl p-6">

        <h2 className="text-lg font-semibold text-[#242238] mb-5">
          Key Insights
        </h2>

        <div className="space-y-4">

          {bestDepartment && (
            <div className="flex items-center gap-3
                            bg-[#F8F7FC] rounded-xl p-4">

              <TrendingUp size={20} color="#7C5CC4" />

              <p className="text-sm text-[#77738B]">
                {bestDepartment.department} has the highest
                average attendance at {bestDepartment.attendance}%.
              </p>

            </div>
          )}

          <div className="flex items-center gap-3
                          bg-[#FFF5F6] rounded-xl p-4">

            <TriangleAlert size={20} color="#C54F6C" />

            <p className="text-sm text-[#77738B]">
              {shortageStudents} students have attendance below 75%.
            </p>

          </div>

          <div className="flex items-center gap-3
                          bg-[#F0FAF5] rounded-xl p-4">

            <GraduationCap size={20} color="#168B73" />

            <p className="text-sm text-[#77738B]">
              {percentage(academicData[0].value)}% of students
              have a CGPA of 8 or above.
            </p>

          </div>

        </div>
      </div>

    </div>
  );
}

export default Analytics;
