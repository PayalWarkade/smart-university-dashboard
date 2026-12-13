import { useState } from "react";
import { Search } from "lucide-react";
import { students } from "../data/students";

const riskStyles = {
  Low: "bg-[#E2F5ED] text-[#168B73]",
  Medium: "bg-[#FFF1DB] text-[#B7791F]",
  High: "bg-[#FCE7EB] text-[#C54F6C]",
};

function Students() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [risk, setRisk] = useState("All");

  // Filter student records
  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.id.toLowerCase().includes(query);

    const matchesDepartment =
      department === "All" ||
      student.department === department;

    const matchesRisk =
      risk === "All" || student.risk === risk;

    return matchesSearch &&
           matchesDepartment &&
           matchesRisk;
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Student Management
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          View and manage university student records.
        </p>
      </div>

      <div className="bg-white border border-[#EEEAF5]
                      rounded-2xl p-6">

        {/* Search and Filters */}
        <div className="flex flex-wrap items-center
                        gap-4 mb-6">

          {/* Search */}
          <div className="flex items-center gap-3
                          bg-[#F8F7FC] border border-[#EEEAF5]
                          rounded-xl px-4 py-3 flex-1">

            <Search size={18} className="text-[#8B879D]" />

            <input
              type="text"
              placeholder="Search by name or student ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none
                         text-sm w-full text-[#242238]"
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
            <option value="CSE">CSE</option>
            <option value="AI & DS">AI & DS</option>
            <option value="AI & ML">AI & ML</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
          </select>

          {/* Risk Filter */}
          <select
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
            className="bg-[#F8F7FC] border border-[#EEEAF5]
                       rounded-xl px-4 py-3 text-sm
                       text-[#77738B] outline-none"
          >
            <option value="All">All Risks</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>

        </div>

        {/* Record Count */}
        <p className="text-sm text-[#8B879D] mb-4">
          Showing {filteredStudents.length} of{" "}
          {students.length} students
        </p>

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
              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="border-b border-[#EEEAF5]
                             hover:bg-[#FAF9FD] transition"
                >

                  <td className="p-4">
                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10 rounded-full
                                      bg-[#EDE7FA] text-[#7C5CC4]
                                      flex items-center justify-center
                                      text-sm font-semibold">

                        {student.name
                          .split(" ")
                          .map((word) => word[0])
                          .join("")}

                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {student.name}
                        </p>

                        <p className="text-xs text-[#8B879D] mt-1">
                          {student.id}
                        </p>
                      </div>

                    </div>
                  </td>

                  <td className="p-4 text-sm text-[#77738B]">
                    {student.department}
                  </td>

                  <td className={`p-4 text-sm font-medium ${
                    student.attendance < 75
                      ? "text-[#C54F6C]"
                      : "text-[#168B73]"
                  }`}>
                    {student.attendance}%
                  </td>

                  <td className="p-4 text-sm">
                    {student.cgpa}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1.5 rounded-full
                                      text-xs font-medium
                                      ${riskStyles[student.risk]}`}>
                      {student.risk} Risk
                    </span>
                  </td>

                </tr>
              ))}

              {/* Empty State */}
              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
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

export default Students;