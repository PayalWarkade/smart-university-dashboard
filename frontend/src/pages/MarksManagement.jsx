import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Users,
  GraduationCap,
  TrendingUp,
  Save,
  RotateCcw,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api, { extractErrorMessage } from "../services/api";

const exams = [
  "Mid Semester 1",
  "Mid Semester 2",
  "End Semester",
  "Assignment",
  "Practical",
];

function getGrade(percentage) {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";

  return "F";
}

function MarksManagement() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [exam, setExam] = useState(exams[0]);
  const [maxMarks, setMaxMarks] = useState("100");
  const [marks, setMarks] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadMarks = useCallback(async (selectedSubjectId, selectedExam) => {
    if (!selectedSubjectId || !selectedExam) {
      setMarks({});
      return;
    }

    try {
      const res = await api.get("/api/marks", {
        params: {
          subject_id: Number(selectedSubjectId),
          exam_type: selectedExam,
        },
      });
      if (res.data.length > 0) {
        const nextMarks = {};
        res.data.forEach((m) => {
          nextMarks[m.student_id] = String(m.obtained_marks);
        });
        setMarks(nextMarks);
        setMaxMarks(String(res.data[0].total_marks));
      } else {
        setMarks({});
        setMaxMarks("100");
      }
      setMessage("");
    } catch (err) {
      setMarks({});
      setMessage(extractErrorMessage(err, "Unable to load saved marks."));
    }
  }, []);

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
          await loadMarks(firstId, exams[0]);
        }
      } catch (err) {
        if (active) {
          setMessage(extractErrorMessage(err, "Failed to load subjects."));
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
  }, [loadMarks]);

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

  const isValidMark = (value) => {
    return (
      value !== undefined &&
      String(value).trim() !== "" &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0 &&
      Number(value) <= Number(maxMarks) &&
      Number(maxMarks) > 0
    );
  };

  const validStudents = enrolledStudents.filter((student) =>
    isValidMark(marks[student.id])
  );

  const getPercentage = (value) => {
    return (Number(value) / Number(maxMarks)) * 100;
  };

  const passedStudents = validStudents.filter(
    (student) => getPercentage(marks[student.id]) >= 40
  ).length;

  const average = validStudents.length
    ? (
        validStudents.reduce(
          (sum, student) => sum + getPercentage(marks[student.id]),
          0
        ) / validStudents.length
      ).toFixed(1)
    : "0.0";

  const passPercentage = validStudents.length
    ? ((passedStudents / validStudents.length) * 100).toFixed(1)
    : "0.0";

  const updateMarks = (studentId, value) => {
    setMarks((previous) => ({
      ...previous,
      [studentId]: value,
    }));
    setMessage("");
  };

  const saveMarks = async () => {
    if (!subjectId) {
      setMessage("Please select a subject.");
      return;
    }

    if (!Number.isFinite(Number(maxMarks)) || Number(maxMarks) <= 0) {
      setMessage("Enter valid maximum marks.");
      return;
    }

    if (enrolledStudents.length === 0) {
      setMessage("No students enrolled in this subject.");
      return;
    }

    if (validStudents.length === 0) {
      setMessage("Please enter valid marks for at least one student.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      await api.post("/api/marks/bulk", {
        subject_id: Number(subjectId),
        exam_type: exam,
        total_marks: Number(maxMarks),
        entries: validStudents.map((student) => ({
          student_id: student.id,
          obtained_marks: Number(marks[student.id]),
        })),
      });
      setMessage("Marks saved successfully to database!");
    } catch (err) {
      setMessage(extractErrorMessage(err, "Unable to save marks."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Marks Management
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Enter and manage student examination results.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <StatCard
          title="Total Students"
          value={enrolledStudents.length}
          icon={Users}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Enrolled in selected subject"
        />

        <StatCard
          title="Average Score"
          value={`${average}%`}
          icon={TrendingUp}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Among valid entered marks"
        />

        <StatCard
          title="Pass Percentage"
          value={`${passPercentage}%`}
          icon={GraduationCap}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Among valid entered marks"
        />

      </div>

      {/* Examination Selection */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold mb-5">
          Examination Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          <div>
            <label className="block text-sm mb-2">
              Subject
            </label>

            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                loadMarks(e.target.value, exam);
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            >
              {subjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.subject_code} — {item.subject_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2">
              Examination
            </label>

            <select
              value={exam}
              onChange={(e) => {
                setExam(e.target.value);
                loadMarks(subjectId, e.target.value);
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            >
              {exams.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2">
              Maximum Marks
            </label>

            <input
              type="number"
              min="1"
              value={maxMarks}
              onChange={(e) => {
                setMaxMarks(e.target.value);
                setMessage("");
              }}
              className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-3 text-sm"
            />
          </div>

        </div>

        <button
          onClick={() => loadMarks(subjectId, exam)}
          className="mt-4 text-sm text-[#7C5CC4] font-medium cursor-pointer"
        >
          Reload Saved Marks
        </button>

      </div>

      {/* Student Marks Table */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex justify-between items-center mb-6">

          <h2 className="text-lg font-semibold">
            Student Marks
          </h2>

          <button
            onClick={() => {
              setMarks({});
              setMessage("");
            }}
            className="flex items-center gap-2 text-sm text-[#8B879D] cursor-pointer"
          >
            <RotateCcw size={16} />
            Reset
          </button>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-[#F8F7FC] text-[#8B879D]">

              <tr>
                <th className="p-4">Enrollment ID</th>
                <th className="p-4">Student Name</th>
                <th className="p-4">Marks Obtained</th>
                <th className="p-4">Percentage</th>
                <th className="p-4">Grade</th>
                <th className="p-4">Result</th>
              </tr>

            </thead>

            <tbody>

              {enrolledStudents.map((student) => {
                const value = marks[student.id] ?? "";
                const valid = isValidMark(value);

                const percentage = valid ? getPercentage(value) : null;

                return (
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

                      <input
                        type="number"
                        min="0"
                        max={maxMarks}
                        step="any"
                        placeholder="Enter marks"
                        value={value}
                        onChange={(e) =>
                          updateMarks(student.id, e.target.value)
                        }
                        className={`w-28 rounded-lg border p-2 outline-none ${
                          value !== "" && !valid
                            ? "border-red-400 bg-red-50"
                            : "border-[#EEEAF5] bg-[#F8F7FC]"
                        }`}
                      />

                    </td>

                    <td className="p-4">
                      {valid ? `${percentage.toFixed(1)}%` : "—"}
                    </td>

                    <td className="p-4 font-semibold text-[#7C5CC4]">
                      {valid ? getGrade(percentage) : "—"}
                    </td>

                    <td className="p-4">

                      {valid ? (
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            percentage >= 40
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {percentage >= 40 ? "Pass" : "Fail"}
                        </span>
                      ) : (
                        <span className="text-xs text-[#8B879D]">
                          {value === "" ? "Pending" : "Invalid"}
                        </span>
                      )}

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

          {!loading && enrolledStudents.length === 0 && (
            <p className="text-center text-sm text-[#8B879D] py-8">
              No enrolled students found for this subject.
            </p>
          )}

        </div>

        {/* Summary */}
        <div className="mt-6 bg-[#F8F7FC] rounded-xl p-4 flex flex-wrap justify-between gap-4 text-sm">

          <span className="text-green-600">
            Passed: {passedStudents}
          </span>

          <span className="text-red-500">
            Failed: {validStudents.length - passedStudents}
          </span>

          <span className="text-[#8B879D]">
            Pending: {enrolledStudents.length - validStudents.length}
          </span>

        </div>

        <p className="text-xs text-[#8B879D] mt-4">
          Minimum passing score is 40%. Saving marks updates student CGPA and academic risk automatically.
        </p>

        {/* Save Button */}
        <div className="flex justify-end mt-6">

          <button
            onClick={saveMarks}
            disabled={saving}
            className="flex items-center gap-2 bg-[#7C5CC4] text-white px-6 py-3 rounded-xl hover:bg-[#6949B0] cursor-pointer disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Marks"}
          </button>

        </div>

        {message && (
          <div
            role="status"
            className={`mt-4 p-4 rounded-xl text-sm ${
              message.startsWith("Marks saved")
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

export default MarksManagement;
