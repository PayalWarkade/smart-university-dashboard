import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const DEFAULT_COLORS = {
  "Low Risk": "#A78BFA",
  "Medium Risk": "#EBC47C",
  "High Risk": "#E69AAB",
};

function RiskChart({ data = [] }) {
  const chartData = data.map((item) => ({
    ...item,
    color: item.color || DEFAULT_COLORS[item.name] || "#A78BFA",
  }));

  const totalStudents = chartData.reduce(
    (total, student) => total + (student.value || 0),
    0
  );

  return (
    <div className="bg-white border border-[#EEEAF5]
                    rounded-2xl p-6 min-w-0">

      {/* Heading */}
      <div>
        <h2 className="text-lg font-semibold text-[#242238]">
          Student Risk Analysis
        </h2>

        <p className="text-sm text-[#8B879D] mt-1">
          Academic risk distribution
        </p>
      </div>

      {/* Donut Chart */}
      <div className="relative w-full h-[240px]">

        <ResponsiveContainer width="100%" height="100%">
          <PieChart>

            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={4}
              cornerRadius={5}
              stroke="none"
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #EEEAF5",
              }}
            />

          </PieChart>
        </ResponsiveContainer>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col
                        items-center justify-center
                        pointer-events-none">

          <h2 className="text-3xl font-bold text-[#242238]">
            {totalStudents.toLocaleString()}
          </h2>

          <p className="text-xs text-[#8B879D] mt-1">
            Total Students
          </p>

        </div>
      </div>

      {/* Custom Legend */}
      <div className="flex flex-wrap justify-center gap-5">

        {chartData.map((item) => (
          <div
            key={item.name}
            className="flex items-center gap-2"
          >
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <span className="text-xs text-[#77738B]">
              {item.name} ({item.value})
            </span>
          </div>
        ))}

      </div>

    </div>
  );
}

export default RiskChart;
