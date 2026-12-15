import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function AttendanceChart({ data = [] }) {
  return (
    <div className="bg-white border border-[#EEEAF5]
                    rounded-2xl p-6 min-w-0">

      {/* Chart Heading */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-[#242238]">
          Attendance Trends
        </h2>

        <p className="text-sm text-[#8B879D] mt-1">
          Monthly attendance performance
        </p>
      </div>

      {/* Chart */}
      <div className="w-full h-[280px]">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-[#8B879D]">
            No attendance trend data recorded yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>

              {/* Gradient */}
              <defs>
                <linearGradient
                  id="attendanceGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#A78BFA"
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="95%"
                    stopColor="#A78BFA"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#EEEAF5"
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8B879D", fontSize: 12 }}
              />

              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `${value}%`}
                tick={{ fill: "#8B879D", fontSize: 12 }}
              />

              <Tooltip
                formatter={(value) => [
                  `${value}%`,
                  "Attendance",
                ]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #EEEAF5",
                  backgroundColor: "#FFFFFF",
                }}
              />

              <Area
                type="monotone"
                dataKey="attendance"
                stroke="#7C5CC4"
                strokeWidth={3}
                fill="url(#attendanceGradient)"
                activeDot={{ r: 6 }}
              />

            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  );
}

export default AttendanceChart;
