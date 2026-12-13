import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { students } from "../data/students";

const departments = [
  ...new Set(students.map((student) => student.department)),
];

const departmentData = departments.map((department) => {
  const departmentStudents = students.filter(
    (student) => student.department === department
  );

  const average =
    departmentStudents.reduce(
      (total, student) => total + student.cgpa,
      0
    ) / departmentStudents.length;

  return {
    department,
    cgpa: Number(average.toFixed(2)),
  };
});

const colors = [
  "#7C5CC4",
  "#A78BFA",
  "#B7A2E9",
  "#C5B5EF",
  "#D1C2F4",
  "#DED2F7",
];

function DepartmentChart() {
  return (
    <div className="bg-white border border-[#EEEAF5]
                    rounded-2xl p-6">

      {/* Heading */}
      <div className="flex flex-wrap items-center
                      justify-between gap-3 mb-6">

        <div>
          <h2 className="text-lg font-semibold text-[#242238]">
            Department Performance
          </h2>

          <p className="text-sm text-[#8B879D] mt-1">
            Average CGPA across departments
          </p>
        </div>

        <span className="bg-[#F8F7FC] text-[#7C5CC4]
                         text-xs font-medium px-4 py-2 rounded-lg">
          Current Semester
        </span>

      </div>

      {/* Bar Chart */}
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
              tick={{ fill: "#8B879D", fontSize: 12 }}
            />

            <YAxis
              domain={[0, 10]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8B879D", fontSize: 12 }}
            />

            <Tooltip
              cursor={{ fill: "#F8F7FC" }}
              formatter={(value) => [value, "Average CGPA"]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #EEEAF5",
              }}
            />

            <Bar
              dataKey="cgpa"
              radius={[8, 8, 0, 0]}
              maxBarSize={55}
            >
              {departmentData.map((entry, index) => (
                <Cell
                  key={entry.department}
                  fill={colors[index % colors.length]}
                />
              ))}
            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>
    </div>
  );
}

export default DepartmentChart;