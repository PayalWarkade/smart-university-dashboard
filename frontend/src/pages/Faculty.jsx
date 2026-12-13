import { useState } from "react";

import {
  Users,
  Building2,
  UserCheck,
  Search,
  Eye,
  X,
} from "lucide-react";

import StatCard from "../components/StatCard";

const facultyData = [
  {
    id: "FAC001",
    name: "Dr. Amit Sharma",
    department: "CSE",
    designation: "Professor",
    email: "amit@example.com",
    subjects: 3,
    status: "Active",
  },
  {
    id: "FAC002",
    name: "Dr. Neha Verma",
    department: "AI & DS",
    designation: "Associate Professor",
    email: "neha@example.com",
    subjects: 2,
    status: "Active",
  },
  {
    id: "FAC003",
    name: "Rahul Mishra",
    department: "AI & ML",
    designation: "Assistant Professor",
    email: "rahul@example.com",
    subjects: 3,
    status: "Active",
  },
  {
    id: "FAC004",
    name: "Priya Gupta",
    department: "IT",
    designation: "Assistant Professor",
    email: "priya@example.com",
    subjects: 2,
    status: "On Leave",
  },
  {
    id: "FAC005",
    name: "Dr. Anjali Patel",
    department: "CSE",
    designation: "Professor",
    email: "anjali@example.com",
    subjects: 4,
    status: "Active",
  },
];

function Faculty() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [selectedFaculty, setSelectedFaculty] = useState(null);

  // Get unique departments

  const departments = [
    ...new Set(facultyData.map((faculty) => faculty.department)),
  ];

  // Count active faculty

  const activeFaculty = facultyData.filter(
    (faculty) => faculty.status === "Active"
  ).length;

  // Search and filter faculty

  const filteredFaculty = facultyData.filter((faculty) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      faculty.name.toLowerCase().includes(query) ||
      faculty.id.toLowerCase().includes(query) ||
      faculty.email.toLowerCase().includes(query);

    const matchesDepartment =
      department === "All" ||
      faculty.department === department;

    const matchesStatus =
      status === "All" ||
      faculty.status === status;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Faculty Management
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          View and manage university faculty members.
        </p>
      </div>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <StatCard
          title="Total Faculty"
          value={facultyData.length}
          icon={Users}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Registered faculty members"
        />

        <StatCard
          title="Departments"
          value={departments.length}
          icon={Building2}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Represented departments"
        />

        <StatCard
          title="Active Faculty"
          value={activeFaculty}
          icon={UserCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Currently active"
        />

      </div>

      {/* Search and Filters */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-5">

        <div className="flex flex-col lg:flex-row gap-4">

          <div className="flex items-center gap-3 flex-1 bg-[#F8F7FC] rounded-xl px-4 py-3">

            <Search
              size={20}
              className="text-[#8B879D]"
            />

            <input
              type="text"
              aria-label="Search faculty"
              placeholder="Search by name, ID or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent outline-none text-sm"
            />

          </div>

          <select
            aria-label="Filter by department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-3 text-sm outline-[#7C5CC4]"
          >
            <option value="All">All Departments</option>

            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}

          </select>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-3 text-sm outline-[#7C5CC4]"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
          </select>

        </div>

      </div>

      {/* Faculty Table */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex justify-between items-center mb-6">

          <h2 className="text-lg font-semibold">
            Faculty Directory
          </h2>

          <p className="text-sm text-[#8B879D]">
            {filteredFaculty.length} faculty members
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Faculty Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Subjects</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>

            </thead>

            <tbody>

              {filteredFaculty.map((faculty) => (

                <tr
                  key={faculty.id}
                  className="border-b border-[#EEEAF5] hover:bg-[#F8F7FC]"
                >

                  <td className="p-4">

                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10 shrink-0 rounded-full bg-[#EDE7FA] text-[#7C5CC4] flex items-center justify-center font-semibold">

                        {faculty.name
                          .replace(/^Dr\.\s*/, "")
                          .split(" ")
                          .slice(0, 2)
                          .map((word) => word[0])
                          .join("")}

                      </div>

                      <div>

                        <p className="font-semibold text-[#242238]">
                          {faculty.name}
                        </p>

                        <p className="text-xs text-[#8B879D] mt-1">
                          {faculty.id}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="p-4">
                    {faculty.department}
                  </td>

                  <td className="p-4">
                    {faculty.designation}
                  </td>

                  <td className="p-4">
                    {faculty.subjects}
                  </td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        faculty.status === "Active"
                          ? "bg-green-100 text-green-600"
                          : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      {faculty.status}
                    </span>

                  </td>

                  <td className="p-4">

                    <button
                      aria-label={`View ${faculty.name}`}
                      onClick={() => setSelectedFaculty(faculty)}
                      className="p-2 rounded-lg bg-[#EDE7FA] text-[#7C5CC4] hover:bg-[#DCD0F5] cursor-pointer"
                    >
                      <Eye size={18} />
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Empty State */}

        {filteredFaculty.length === 0 && (

          <div className="text-center py-12">

            <Users
              size={40}
              className="mx-auto text-[#A78BFA]"
            />

            <h3 className="font-semibold mt-4">
              No faculty members found
            </h3>

            <button
              onClick={() => {
                setSearch("");
                setDepartment("All");
                setStatus("All");
              }}
              className="text-sm text-[#7C5CC4] mt-3 cursor-pointer"
            >
              Clear filters
            </button>

          </div>

        )}

      </div>

      {/* Faculty Details Modal */}

      {selectedFaculty && (

        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="faculty-modal-title"
            className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto"
          >

            <div className="flex justify-between items-center mb-6">

              <h2
                id="faculty-modal-title"
                className="text-xl font-bold text-[#242238]"
              >
                Faculty Details
              </h2>

              <button
                aria-label="Close faculty details"
                onClick={() => setSelectedFaculty(null)}
                className="text-[#8B879D] hover:text-red-500 cursor-pointer"
              >
                <X size={22} />
              </button>

            </div>

            <div className="space-y-4">

              {[
                ["Faculty Name", selectedFaculty.name],
                ["Employee ID", selectedFaculty.id],
                ["Email", selectedFaculty.email],
                ["Department", selectedFaculty.department],
                ["Designation", selectedFaculty.designation],
                ["Assigned Subjects", selectedFaculty.subjects],
                ["Status", selectedFaculty.status],
              ].map(([label, value]) => (

                <div
                  key={label}
                  className="flex justify-between gap-4 bg-[#F8F7FC] rounded-xl p-4 text-sm"
                >

                  <span className="text-[#8B879D]">
                    {label}
                  </span>

                  <span className="font-medium text-[#242238] break-all text-right">
                    {value}
                  </span>

                </div>

              ))}

            </div>

            <button
              onClick={() => setSelectedFaculty(null)}
              className="w-full mt-6 py-3 bg-[#7C5CC4] text-white rounded-xl cursor-pointer hover:bg-[#6949B0]"
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Faculty;