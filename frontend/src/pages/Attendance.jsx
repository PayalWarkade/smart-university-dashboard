import { useState } from "react";

import {
  Users,
  CalendarCheck,
  CalendarX,
  Save,
  CheckCircle,
  Search,
} from "lucide-react";

import StatCard from "../components/StatCard";
import { students } from "../data/students";

const subjects = [
  "Machine Learning",
  "Operating Systems",
  "DBMS",
  "Data Science",
  "Computer Networks",
  "Theory of Computation",
];

function getToday() {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function Attendance() {
  const [subject, setSubject] = useState(subjects[0]);
  const [date, setDate] = useState(getToday());
  const [lecture, setLecture] = useState("1");
  const [search, setSearch] = useState("");
  const [attendance, setAttendance] = useState({});
  const [message, setMessage] = useState("");

  // Generate a unique key for each attendance session

  const sessionKey =
    `attendance-${date}-${subject}-${lecture}`;

  // Load previously saved attendance

  const loadAttendance = (
    selectedDate,
    selectedSubject,
    selectedLecture
  ) => {
    const key =
      `attendance-${selectedDate}-${selectedSubject}-${selectedLecture}`;

    try {
      const saved = localStorage.getItem(key);

      setAttendance(saved ? JSON.parse(saved) : {});
    } catch {
      setAttendance({});
    }

    setMessage("");
  };

  // Calculate attendance statistics

  const totalStudents = students.length;

  const presentCount = students.filter(
    (student) => attendance[student.id] === "Present"
  ).length;

  const absentCount = students.filter(
    (student) => attendance[student.id] === "Absent"
  ).length;

  const unmarkedCount =
    totalStudents - presentCount - absentCount;

  const percentage = totalStudents
    ? ((presentCount / totalStudents) * 100).toFixed(1)
    : "0.0";

  // Mark individual student

  const markAttendance = (studentId, status) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: status,
    }));

    setMessage("");
  };

  // Mark all students present

  const markAllPresent = () => {
    const updated = {};

    students.forEach((student) => {
      updated[student.id] = "Present";
    });

    setAttendance(updated);
    setMessage("");
  };

  // Reset attendance

  const resetAttendance = () => {
    setAttendance({});
    setMessage("");
  };

  // Save attendance locally

  const saveAttendance = () => {
    if (!date || date > getToday()) {
      setMessage("Please select a valid attendance date.");
      return;
    }

    if (unmarkedCount > 0) {
      setMessage("Please mark attendance for every student.");
      return;
    }

    try {
      localStorage.setItem(
        sessionKey,
        JSON.stringify(attendance)
      );

      setMessage("Attendance saved successfully on this device!");
    } catch {
      setMessage("Unable to save attendance.");
    }
  };

  // Search students

  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase().trim();

    return (
      student.name.toLowerCase().includes(query) ||
      String(student.id).toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Attendance Management
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Mark and manage daily student attendance.
        </p>
      </div>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <StatCard
          title="Total Students"
          value={totalStudents}
          icon={Users}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Students in demo class"
        />

        <StatCard
          title="Present"
          value={presentCount}
          icon={CalendarCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Marked present"
        />

        <StatCard
          title="Absent"
          value={absentCount}
          icon={CalendarX}
          color="#DC2626"
          bgColor="#FEE2E2"
          description="Marked absent"
        />

      </div>

      {/* Attendance Session Selection */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold mb-5">
          Attendance Session
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          <div>
            <label className="block text-sm mb-2">
              Select Subject
            </label>

            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);

                loadAttendance(
                  date,
                  e.target.value,
                  lecture
                );
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            >
              {subjects.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2">
              Select Date
            </label>

            <input
              type="date"
              value={date}
              max={getToday()}
              onChange={(e) => {
                setDate(e.target.value);

                loadAttendance(
                  e.target.value,
                  subject,
                  lecture
                );
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Lecture Number
            </label>

            <select
              value={lecture}
              onChange={(e) => {
                setLecture(e.target.value);

                loadAttendance(
                  date,
                  subject,
                  e.target.value
                );
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            >
              {Array.from({ length: 8 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  Lecture {i + 1}
                </option>
              ))}
            </select>
          </div>

        </div>

        <button
          onClick={() =>
            loadAttendance(date, subject, lecture)
          }
          className="mt-4 text-sm text-[#7C5CC4] font-medium cursor-pointer"
        >
          Load Saved Attendance
        </button>

      </div>

      {/* Student Attendance Table */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

          <h2 className="text-lg font-semibold">
            Student Attendance
          </h2>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={markAllPresent}
              className="flex items-center gap-2 bg-green-50 text-green-600 px-4 py-2 rounded-lg text-sm cursor-pointer"
            >
              <CheckCircle size={16} />
              Mark All Present
            </button>

            <button
              onClick={resetAttendance}
              className="bg-[#F8F7FC] px-4 py-2 rounded-lg text-sm cursor-pointer"
            >
              Reset
            </button>

          </div>

        </div>

        {/* Search Bar */}

        <div className="flex items-center gap-3 bg-[#F8F7FC] rounded-xl p-3 mb-5">

          <Search
            size={18}
            className="text-[#8B879D]"
          />

          <input
            type="text"
            placeholder="Search student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none w-full text-sm"
          />

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Student ID</th>
                <th className="p-4">Student Name</th>
                <th className="p-4">Status</th>
                <th className="p-4">Mark Attendance</th>
              </tr>

            </thead>

            <tbody>

              {filteredStudents.map((student) => (

                <tr
                  key={student.id}
                  className="border-b border-[#EEEAF5]"
                >

                  <td className="p-4">
                    {student.id}
                  </td>

                  <td className="p-4 font-medium">
                    {student.name}
                  </td>

                  <td className="p-4">

                    <span
                      className={`text-xs font-medium ${
                        attendance[student.id] === "Present"
                          ? "text-green-600"
                          : attendance[student.id] === "Absent"
                          ? "text-red-500"
                          : "text-[#8B879D]"
                      }`}
                    >
                      {attendance[student.id] || "Not Marked"}
                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          markAttendance(student.id, "Present")
                        }
                        className={`px-4 py-2 rounded-lg text-xs cursor-pointer ${
                          attendance[student.id] === "Present"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        Present
                      </button>

                      <button
                        onClick={() =>
                          markAttendance(student.id, "Absent")
                        }
                        className={`px-4 py-2 rounded-lg text-xs cursor-pointer ${
                          attendance[student.id] === "Absent"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        Absent
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredStudents.length === 0 && (
            <p className="text-center text-sm text-[#8B879D] py-8">
              No students found.
            </p>
          )}

        </div>

        {/* Attendance Summary */}

        <div className="mt-6 bg-[#F8F7FC] rounded-xl p-4 flex flex-wrap gap-5 justify-between">

          <p className="text-sm text-green-600">
            Present: {presentCount}
          </p>

          <p className="text-sm text-red-500">
            Absent: {absentCount}
          </p>

          <p className="text-sm text-[#8B879D]">
            Unmarked: {unmarkedCount}
          </p>

          <p className="text-sm font-semibold text-[#7C5CC4]">
            Attendance: {percentage}%
          </p>

        </div>

        {/* Save Button */}

        <div className="flex justify-end mt-6">

          <button
            onClick={saveAttendance}
            className="flex items-center gap-2 bg-[#7C5CC4] text-white px-6 py-3 rounded-xl hover:bg-[#6949B0] cursor-pointer"
          >
            <Save size={18} />
            Save Attendance
          </button>

        </div>

        {message && (

          <div
            role="status"
            className={`mt-4 rounded-xl p-4 text-sm ${
              message.startsWith("Attendance saved")
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {message}
          </div>

        )}

      </div>

    </div>
  );
}

export default Attendance;