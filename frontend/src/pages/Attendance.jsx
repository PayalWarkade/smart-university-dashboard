import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Users,
  CalendarCheck,
  CalendarX,
  Save,
  CheckCircle,
  Search,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api, { extractErrorMessage } from "../services/api";

function getToday() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

function Attendance() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [date, setDate] = useState(getToday());
  const [search, setSearch] = useState("");
  const [attendance, setAttendance] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSessionAttendance = useCallback(
    async (selectedSubjectId, selectedDate) => {
      if (!selectedSubjectId || !selectedDate) {
        setAttendance({});
        return;
      }

      try {
        const res = await api.get("/api/attendance", {
          params: {
            subject_id: Number(selectedSubjectId),
            date: selectedDate,
          },
        });
        const map = {};
        res.data.forEach((record) => {
          map[record.student_id] = record.status;
        });
        setAttendance(map);
      } catch (err) {
        setMessage(
          extractErrorMessage(err, "Unable to load attendance session.")
        );
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    async function init() {
      setLoading(true);
      try {
        const [subjectsRes, studentsRes] = await Promise.all([
          api.get("/api/subjects"),
          api.get("/api/students"),
        ]);
        if (!active) return;

        setSubjects(subjectsRes.data);
        setStudents(studentsRes.data);
        if (subjectsRes.data.length > 0) {
          const firstId = String(subjectsRes.data[0].id);
          setSubjectId(firstId);
          await loadSessionAttendance(firstId, date);
        }
      } catch (err) {
        if (active) {
          setMessage(
            extractErrorMessage(err, "Failed to load subjects and students.")
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [date, loadSessionAttendance]);

  const selectedSubject = useMemo(
    () => subjects.find((s) => String(s.id) === String(subjectId)) || null,
    [subjects, subjectId]
  );

  const enrolledStudents = useMemo(() => {
    if (!selectedSubject) return [];
    return students.filter(
      (s) =>
        s.department_id === selectedSubject.department_id &&
        s.semester === selectedSubject.semester
    );
  }, [selectedSubject, students]);

  const totalStudents = enrolledStudents.length;

  const presentCount = enrolledStudents.filter(
    (student) =>
      attendance[student.id] === "present" ||
      attendance[student.id] === "late"
  ).length;

  const absentCount = enrolledStudents.filter(
    (student) => attendance[student.id] === "absent"
  ).length;

  const unmarkedCount = totalStudents - presentCount - absentCount;

  const percentage = totalStudents
    ? ((presentCount / totalStudents) * 100).toFixed(1)
    : "0.0";

  const markAttendance = (studentId, status) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: status,
    }));
    setMessage("");
  };

  const markAllPresent = () => {
    const updated = {};
    enrolledStudents.forEach((student) => {
      updated[student.id] = "present";
    });
    setAttendance(updated);
    setMessage("");
  };

  const resetAttendance = () => {
    setAttendance({});
    setMessage("");
  };

  const saveAttendance = async () => {
    if (!subjectId) {
      setMessage("Please select a subject.");
      return;
    }

    if (!date || date > getToday()) {
      setMessage("Please select a valid attendance date.");
      return;
    }

    if (enrolledStudents.length === 0) {
      setMessage("No enrolled students found for this subject.");
      return;
    }

    if (unmarkedCount > 0) {
      setMessage("Please mark attendance for every student.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      await api.post("/api/attendance/bulk", {
        subject_id: Number(subjectId),
        date,
        records: enrolledStudents.map((student) => ({
          student_id: student.id,
          status: attendance[student.id],
        })),
      });
      setMessage("Attendance saved successfully!");
    } catch (err) {
      setMessage(extractErrorMessage(err, "Unable to save attendance."));
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents = enrolledStudents.filter((student) => {
    const query = search.toLowerCase().trim();

    return (
      student.full_name.toLowerCase().includes(query) ||
      student.enrollment_number.toLowerCase().includes(query)
    );
  });

  const statusLabel = (value) => {
    if (!value) return "Not Marked";
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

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
          description="Enrolled in selected subject"
        />

        <StatCard
          title="Present / Late"
          value={presentCount}
          icon={CalendarCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Marked present or late"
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm mb-2">
              Select Subject
            </label>

            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setMessage("");
                loadSessionAttendance(e.target.value, date);
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            >
              {subjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.subject_code} — {item.subject_name} ({item.department_code})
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
                setMessage("");
                loadSessionAttendance(subjectId, e.target.value);
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            />
          </div>

        </div>

        <button
          onClick={() => loadSessionAttendance(subjectId, date)}
          className="mt-4 text-sm text-[#7C5CC4] font-medium cursor-pointer"
        >
          Reload Saved Attendance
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
                <th className="p-4">Enrollment ID</th>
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
                    {student.enrollment_number}
                  </td>

                  <td className="p-4 font-medium">
                    {student.full_name}
                  </td>

                  <td className="p-4">

                    <span
                      className={`text-xs font-medium ${
                        attendance[student.id] === "present"
                          ? "text-green-600"
                          : attendance[student.id] === "late"
                          ? "text-amber-600"
                          : attendance[student.id] === "absent"
                          ? "text-red-500"
                          : "text-[#8B879D]"
                      }`}
                    >
                      {statusLabel(attendance[student.id])}
                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          markAttendance(student.id, "present")
                        }
                        className={`px-4 py-2 rounded-lg text-xs cursor-pointer ${
                          attendance[student.id] === "present"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        Present
                      </button>

                      <button
                        onClick={() =>
                          markAttendance(student.id, "late")
                        }
                        className={`px-4 py-2 rounded-lg text-xs cursor-pointer ${
                          attendance[student.id] === "late"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        Late
                      </button>

                      <button
                        onClick={() =>
                          markAttendance(student.id, "absent")
                        }
                        className={`px-4 py-2 rounded-lg text-xs cursor-pointer ${
                          attendance[student.id] === "absent"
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

          {!loading && filteredStudents.length === 0 && (
            <p className="text-center text-sm text-[#8B879D] py-8">
              No students found for this subject.
            </p>
          )}

        </div>

        {/* Attendance Summary */}
        <div className="mt-6 bg-[#F8F7FC] rounded-xl p-4 flex flex-wrap gap-5 justify-between">

          <p className="text-sm text-green-600">
            Present / Late: {presentCount}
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
            disabled={saving}
            className="flex items-center gap-2 bg-[#7C5CC4] text-white px-6 py-3 rounded-xl hover:bg-[#6949B0] cursor-pointer disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Attendance"}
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
