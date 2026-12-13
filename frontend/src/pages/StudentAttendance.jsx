import { useState } from "react";

import {
  CalendarDays,
  CalendarCheck,
  CalendarX,
  ChartPie,
  Calculator,
} from "lucide-react";

import StatCard from "../components/StatCard";

function StudentAttendance() {
  const subjects = [
    { name: "Machine Learning", total: 20, attended: 16 },
    { name: "Operating Systems", total: 20, attended: 13 },
    { name: "Database Management", total: 20, attended: 17 },
    { name: "Computer Networks", total: 20, attended: 11 },
    { name: "Theory of Computation", total: 20, attended: 11 },
  ];

  const totalLectures = subjects.reduce(
    (sum, subject) => sum + subject.total,
    0
  );

  const attendedLectures = subjects.reduce(
    (sum, subject) => sum + subject.attended,
    0
  );

  const absentLectures = totalLectures - attendedLectures;

  const percentage =
    totalLectures > 0
      ? (attendedLectures / totalLectures) * 100
      : 0;

  // Attendance calculator

  const [total, setTotal] = useState(totalLectures);
  const [attended, setAttended] = useState(attendedLectures);
  const [target, setTarget] = useState(75);

  const valid =
    total !== "" &&
    attended !== "" &&
    Number.isInteger(Number(total)) &&
    Number.isInteger(Number(attended)) &&
    Number(total) > 0 &&
    Number(attended) >= 0 &&
    Number(attended) <= Number(total);

  const requiredLectures = valid
    ? Math.max(
        0,
        Math.ceil(
          (target * total - 100 * attended) /
            (100 - target)
        )
      )
    : 0;

  return (
    <div className="space-y-6">

      {/* Heading */}

      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          My Attendance
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Monitor your attendance and stay on track.
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Lectures"
          value={totalLectures}
          icon={CalendarDays}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Current semester"
        />

        <StatCard
          title="Attended Lectures"
          value={attendedLectures}
          icon={CalendarCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Present lectures"
        />

        <StatCard
          title="Absent Lectures"
          value={absentLectures}
          icon={CalendarX}
          color="#DC2626"
          bgColor="#FEE2E2"
          description="Missed lectures"
        />

        <StatCard
          title="Attendance"
          value={`${percentage.toFixed(1)}%`}
          icon={ChartPie}
          color={percentage >= 75 ? "#16A34A" : "#D97706"}
          bgColor={percentage >= 75 ? "#DCFCE7" : "#FEF3C7"}
          description="Overall attendance"
        />

      </div>

      {/* Attendance Calculator */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Calculator className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            Attendance Calculator
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          <div>
            <label className="text-sm font-medium">
              Total Lectures
            </label>

            <input
              type="number"
              min="1"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              className="w-full mt-2 p-3 rounded-xl bg-[#F8F7FC] border border-[#EEEAF5] outline-[#7C5CC4]"
            />
          </div>

          <div>
            <label className="text-sm font-medium">
              Attended Lectures
            </label>

            <input
              type="number"
              min="0"
              max={total}
              value={attended}
              onChange={(e) => setAttended(e.target.value)}
              className="w-full mt-2 p-3 rounded-xl bg-[#F8F7FC] border border-[#EEEAF5] outline-[#7C5CC4]"
            />
          </div>

          <div>
            <label className="text-sm font-medium">
              Target Attendance
            </label>

            <select
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="w-full mt-2 p-3 rounded-xl bg-[#F8F7FC] border border-[#EEEAF5] outline-[#7C5CC4]"
            >
              <option value={60}>60%</option>
              <option value={75}>75%</option>
              <option value={80}>80%</option>
              <option value={90}>90%</option>
            </select>
          </div>

        </div>

        <div className="bg-[#EDE7FA] rounded-xl p-5 mt-6">

          {valid ? (
            <>
              <p className="text-sm text-[#625D73]">
                Current attendance:{" "}
                {((attended / total) * 100).toFixed(2)}%
              </p>

              <h3 className="text-3xl font-bold text-[#7C5CC4] mt-2">
                {requiredLectures} Lectures
              </h3>

              <p className="text-sm text-[#625D73] mt-2">
                {requiredLectures === 0
                  ? "You have already achieved your target."
                  : `Attend the next ${requiredLectures} consecutive lectures to reach ${target}% attendance.`}
              </p>
            </>
          ) : (
            <p className="text-red-500">
              Please enter valid lecture counts.
            </p>
          )}

        </div>

      </div>

      {/* Subject-wise Attendance */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold mb-6">
          Subject-wise Attendance
        </h2>

        {subjects.map((subject) => {
          const attendance =
            (subject.attended / subject.total) * 100;

          return (
            <div key={subject.name} className="mb-6">

              <div className="flex justify-between mb-2">

                <div>
                  <h3 className="text-sm font-medium">
                    {subject.name}
                  </h3>

                  <p className="text-xs text-[#8B879D] mt-1">
                    {subject.attended} of {subject.total} lectures
                  </p>
                </div>

                <span
                  className={`text-sm font-semibold ${
                    attendance >= 75
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {attendance.toFixed(1)}%
                </span>

              </div>

              <div className="h-2.5 bg-[#F0EDF7] rounded-full">

                <div
                  className={`h-2.5 rounded-full transition-all ${
                    attendance >= 75
                      ? "bg-[#9274D1]"
                      : "bg-red-400"
                  }`}
                  style={{ width: `${attendance}%` }}
                />

              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}

export default StudentAttendance;