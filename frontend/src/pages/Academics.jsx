import { useState } from "react";

import {
  GraduationCap,
  Trophy,
  Award,
  Search,
} from "lucide-react";

import StatCard from "../components/StatCard";
import DepartmentChart from "../components/DepartmentChart";
import { students } from "../data/students";

function Academics() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [performance, setPerformance] = useState("All");

  // Calculate average CGPA
  const averageCGPA = students.length
    ? (
        students.reduce(
          (total, student) => total + student.cgpa,
          0
        ) / students.length
      ).toFixed(2)
    : "0.00";

  // Calculate highest CGPA
  const highestCGPA = students.length
    ? Math.max(
        ...students.map((student) => student.cgpa)
      ).toFixed(2)
    : "0.00";

  // Count excellent performers
  const excellentStudents = students.filter(
    (student) => student.cgpa >= 8
  ).length;

  // Academic performance classification
  const getPerformance = (cgpa) => {
    if (cgpa >= 8) return "Excellent";
    if (cgpa >= 6) return "Average";
    return "Needs Improvement";
  };

  const performanceStyles = {
    Excellent: "bg-[#E2F5ED] text-[#168B73]",
    Average: "bg-[#FFF1DB] text-[#B7791F]",
    "Needs Improvement": "bg-[#FCE7EB] text-[#C54F6C]",
  };

  // Generate unique department names
  const departments = [
    ...new Set(students.map((student) => student.department)),
  ];

  // Search and filter students
  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.id.toLowerCase().includes(query);

    const matchesDepartment =
      department === "All" ||
      student.department === department;

    const matchesPerformance =
      performance === "All" ||
      getPerformance(student.cgpa) === performance;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesPerformance
    );
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Academic Performance
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Analyze student grades and academic achievements.
        </p>
      </div>

      {/* Academic Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <StatCard
          title="Average CGPA"
          value={averageCGPA}
          icon={GraduationCap}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Overall academic performance"
        />

        <StatCard
          title="Highest CGPA"
          value={highestCGPA}
          icon={Trophy}
          color="#B7791F"
          bgColor="#FFF1DB"
          description="Highest student achievement"
        />

        <StatCard
          title="Excellent Performers"
          value={excellentStudents}
          icon={Award}
          color="#168B73"
          bgColor="#E2F5ED"
          description="Students with CGPA 8 or above"
        />

      </div>

      {/* Department Performance Chart */}
      <DepartmentChart />

      {/* Academic Records */}
      <div className="bg-white border border-[#EEEAF5]
                      rounded-2xl p-6">

        <h2 className="text-lg font-semibold text-[#242238]">
          Student Academic Records
        </h2>

        <p className="text-sm text-[#8B879D] mt-1 mb-6">
          Monitor individual student academic performance.
        </p>

        {/* Search and Filters */}
        <div className="flex flex-wrap gap-4 mb-6">

          <div className="flex items-center gap-3 flex-1
                          bg-[#F8F7FC] border border-[#EEEAF5]
                          rounded-xl px-4 py-3">

            <Search size={18} className="text-[#8B879D]" />

            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none
                         text-sm w-full"
            />

          </div>

          {/* Department Filter */}
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="bg-[#F8F7FC] border border-[#EEEAF5]
                       rounded-xl px-4 py-3 text-sm
                       text-[#77738B] outline-none"
          >
            <option value="All">All Departments</option>

            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}

          </select>

          {/* Performance Filter */}
          <select
            value={performance}
            onChange={(e) => setPerformance(e.target.value)}
            className="bg-[#F8F7FC] border border-[#EEEAF5]
                       rounded-xl px-4 py-3 text-sm
                       text-[#77738B] outline-none"
          >
            <option value="All">All Performance</option>
            <option value="Excellent">Excellent</option>
            <option value="Average">Average</option>
            <option value="Needs Improvement">
              Needs Improvement
            </option>
          </select>

        </div>

        {/* Record Count */}
        <p className="text-sm text-[#8B879D] mb-4">
          Showing {filteredStudents.length} of{" "}
          {students.length} students
        </p>

        {/* Academic Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-[#F8F7FC]">
              <tr className="text-xs text-[#8B879D]">
                <th className="p-4 font-medium">Student</th>
                <th className="p-4 font-medium">Department</th>
                <th className="p-4 font-medium">CGPA</th>
                <th className="p-4 font-medium">Performance</th>
              </tr>
            </thead>

            <tbody>

              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="border-b border-[#EEEAF5]
                             hover:bg-[#FAF9FD] transition"
                >

                  <td className="p-4">
                    <p className="text-sm font-semibold">
                      {student.name}
                    </p>

                    <p className="text-xs text-[#8B879D] mt-1">
                      {student.id}
                    </p>
                  </td>

                  <td className="p-4 text-sm text-[#77738B]">
                    {student.department}
                  </td>

                  {/* CGPA Progress Bar */}
                  <td className="p-4">

                    <div className="flex items-center gap-3">

                      <div className="w-32 h-2 bg-[#EEEAF5]
                                      rounded-full overflow-hidden">

                        <div
                          className="h-full bg-[#A78BFA]
                                     rounded-full transition-all"
                          style={{
                            width: `${student.cgpa * 10}%`,
                          }}
                        />

                      </div>

                      <span className="text-sm font-medium">
                        {student.cgpa.toFixed(2)}
                      </span>

                    </div>

                  </td>

                  {/* Performance Status */}
                  <td className="p-4">

                    <span
                      className={`px-3 py-1.5 rounded-full
                        text-xs font-medium
                        ${performanceStyles[
                          getPerformance(student.cgpa)
                        ]}`}
                    >
                      {getPerformance(student.cgpa)}
                    </span>

                  </td>

                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="p-10 text-center text-[#8B879D]"
                  >
                    No students found.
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

export default Academics;