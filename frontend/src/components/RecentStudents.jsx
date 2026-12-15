import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const riskStyles = {
  Low: "bg-[#E2F5ED] text-[#168B73]",
  Medium: "bg-[#FFF1DB] text-[#B7791F]",
  High: "bg-[#FCE7EB] text-[#C54F6C]",
};

function RecentStudents({ students = [] }) {
  const recent = students.slice(0, 6);

  return (
    <div className="bg-white border border-[#EEEAF5]
                    rounded-2xl p-6">

      {/* Heading */}
      <div className="flex flex-wrap items-center
                      justify-between gap-3 mb-6">

        <div>
          <h2 className="text-lg font-semibold text-[#242238]">
            Recent Student Records
          </h2>

          <p className="text-sm text-[#8B879D] mt-1">
            Monitor student academic performance
          </p>
        </div>

        <Link
          to="/students"
          className="flex items-center gap-2 text-sm
                     font-medium text-[#7C5CC4]
                     hover:text-[#6040AA]"
        >
          View All
          <ArrowRight size={16} />
        </Link>

      </div>

      {/* Student Table */}
      <div className="overflow-x-auto">

        <table className="w-full text-left whitespace-nowrap">

          <thead className="bg-[#F8F7FC]">
            <tr className="text-xs text-[#8B879D]">
              <th className="p-4 font-medium">Student</th>
              <th className="p-4 font-medium">Department</th>
              <th className="p-4 font-medium">Attendance</th>
              <th className="p-4 font-medium">CGPA</th>
              <th className="p-4 font-medium">Risk Status</th>
            </tr>
          </thead>

          <tbody>
            {recent.map((student) => (
              <tr
                key={student.id}
                className="border-b border-[#EEEAF5]
                           hover:bg-[#FAF9FD] transition-colors"
              >

                {/* Student Name */}
                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full
                                    bg-[#EDE7FA] text-[#7C5CC4]
                                    flex items-center justify-center
                                    text-sm font-semibold">

                      {student.full_name
                        .split(" ")
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")}

                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#242238]">
                        {student.full_name}
                      </p>

                      <p className="text-xs text-[#8B879D] mt-1">
                        {student.enrollment_number}
                      </p>
                    </div>

                  </div>
                </td>

                {/* Department */}
                <td className="p-4 text-sm text-[#77738B]">
                  {student.department_code}
                </td>

                {/* Attendance */}
                <td className="p-4 text-sm font-medium">
                  <span className={
                    student.attendance_percentage < 75
                      ? "text-[#C54F6C]"
                      : "text-[#168B73]"
                  }>
                    {student.attendance_percentage}%
                  </span>
                </td>

                {/* CGPA */}
                <td className="p-4 text-sm text-[#242238]">
                  {Number(student.cgpa).toFixed(2)}
                </td>

                {/* Risk Status */}
                <td className="p-4">
                  <span className={`px-3 py-1.5 rounded-full
                                    text-xs font-medium
                                    ${riskStyles[student.risk_level] || riskStyles.Low}`}>
                    {student.risk_level} Risk
                  </span>
                </td>

              </tr>
            ))}

            {recent.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-sm text-[#8B879D]"
                >
                  No student records found.
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>
    </div>
  );
}

export default RecentStudents;
