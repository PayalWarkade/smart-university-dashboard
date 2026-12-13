import {
  Users,
  BookOpen,
  CalendarCheck,
  AlertTriangle,
  GraduationCap,
  ClipboardList,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";

function FacultyDashboard() {
  const subjects = [
    {
      name: "Machine Learning",
      semester: "5th Semester",
      section: "A",
      students: 60,
      attendance: 86,
    },
    {
      name: "Database Management",
      semester: "3rd Semester",
      section: "B",
      students: 55,
      attendance: 82,
    },
    {
      name: "Data Structures",
      semester: "3rd Semester",
      section: "A",
      students: 65,
      attendance: 89,
    },
  ];

  const atRiskStudents = [
    {
      id: "ST001",
      name: "Rohan Sharma",
      attendance: 58,
      cgpa: 5.8,
      risk: "High",
    },
    {
      id: "ST002",
      name: "Ananya Verma",
      attendance: 68,
      cgpa: 6.4,
      risk: "Medium",
    },
    {
      id: "ST003",
      name: "Aditya Patel",
      attendance: 52,
      cgpa: 5.2,
      risk: "High",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Welcome Section */}

      <div className="bg-[#EDE7FA] rounded-2xl p-7">

        <p className="text-[#7C5CC4] text-sm font-medium">
          FACULTY PORTAL
        </p>

        <h1 className="text-3xl font-bold text-[#242238] mt-2">
          Welcome, Faculty!
        </h1>

        <p className="text-[#8B879D] mt-2">
          Manage your classes, monitor student performance
          and track academic progress.
        </p>

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Assigned Students"
          value="180"
          icon={Users}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Across assigned classes"
        />

        <StatCard
          title="Assigned Subjects"
          value="3"
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Current semester"
        />

        <StatCard
          title="Average Attendance"
          value="85.7%"
          icon={CalendarCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Assigned classes"
        />

        <StatCard
          title="At-Risk Students"
          value="3"
          icon={AlertTriangle}
          color="#DC2626"
          bgColor="#FEE2E2"
          description="Require attention"
        />

      </div>

      {/* Quick Actions */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {[
          {
            title: "Manage Attendance",
            description: "Record and update student attendance",
            icon: CalendarCheck,
            path: "/attendance",
          },
          {
            title: "Update Marks",
            description: "Manage academic records",
            icon: ClipboardList,
            path: "/academics",
          },
          {
            title: "Risk Analysis",
            description: "Identify students requiring support",
            icon: AlertTriangle,
            path: "/risk-prediction",
          },
        ].map((action) => (

          <Link
            key={action.title}
            to={action.path}
            className="bg-white border border-[#EEEAF5]
            rounded-2xl p-5 hover:border-[#9274D1]
            hover:shadow-sm transition-all"
          >

            <div className="flex justify-between items-center">

              <div className="bg-[#EDE7FA] p-3 rounded-xl">
                <action.icon
                  size={22}
                  className="text-[#7C5CC4]"
                />
              </div>

              <ArrowRight
                size={18}
                className="text-[#8B879D]"
              />

            </div>

            <h3 className="font-semibold text-[#242238] mt-4">
              {action.title}
            </h3>

            <p className="text-sm text-[#8B879D] mt-1">
              {action.description}
            </p>

          </Link>

        ))}

      </div>

      {/* Assigned Subjects */}

      <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

        <div className="flex items-center gap-3 mb-6">

          <BookOpen className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            My Assigned Subjects
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {subjects.map((subject) => (

            <div
              key={subject.name}
              className="bg-[#F8F7FC] rounded-xl p-5"
            >

              <h3 className="font-semibold text-[#242238]">
                {subject.name}
              </h3>

              <p className="text-sm text-[#8B879D] mt-1">
                {subject.semester} | Section {subject.section}
              </p>

              <div className="flex items-center gap-2 mt-4 text-sm">

                <Users size={16} className="text-[#7C5CC4]" />

                {subject.students} Students

              </div>

              <div className="flex justify-between text-sm mt-4 mb-2">

                <span>Average Attendance</span>

                <span className="font-semibold">
                  {subject.attendance}%
                </span>

              </div>

              <div className="h-2 bg-[#E8E2F2] rounded-full">

                <div
                  className="h-2 bg-[#9274D1] rounded-full"
                  style={{
                    width: `${subject.attendance}%`,
                  }}
                />

              </div>

            </div>

          ))}

        </div>

      </div>

      {/* At-Risk Students */}

      <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

        <div className="flex items-center gap-3 mb-6">

          <GraduationCap className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            Students Requiring Attention
          </h2>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Student ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Attendance</th>
                <th className="p-4">CGPA</th>
                <th className="p-4">Risk Level</th>
              </tr>

            </thead>

            <tbody>

              {atRiskStudents.map((student) => (

                <tr
                  key={student.id}
                  className="border-b border-[#EEEAF5]"
                >

                  <td className="p-4">{student.id}</td>

                  <td className="p-4 font-medium">
                    {student.name}
                  </td>

                  <td className="p-4">
                    {student.attendance}%
                  </td>

                  <td className="p-4">{student.cgpa}</td>

                  <td className="p-4">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        student.risk === "High"
                          ? "bg-red-100 text-red-600"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {student.risk}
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

export default FacultyDashboard;