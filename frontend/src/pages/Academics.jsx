import { useCallback, useEffect, useState } from "react";

import {
  GraduationCap,
  Trophy,
  Award,
  Search,
  Plus,
  Trash2,
  BookOpen,
  Building2,
} from "lucide-react";

import StatCard from "../components/StatCard";
import DepartmentChart from "../components/DepartmentChart";
import { useAuth } from "../context/AuthContext";
import api, { extractErrorMessage } from "../services/api";

function Academics() {
  const { role } = useAuth();
  const isAdmin = role === "admin";

  const [students, setStudents] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [performance, setPerformance] = useState("All");

  // Admin department form
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");

  // Admin subject form
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectDeptId, setSubjectDeptId] = useState("");
  const [subjectSemester, setSubjectSemester] = useState("5");
  const [subjectFacultyId, setSubjectFacultyId] = useState("");

  const loadAcademics = useCallback(async () => {
    try {
      const requests = [
        api.get("/api/students"),
        api.get("/api/departments"),
        api.get("/api/subjects"),
      ];
      if (isAdmin) {
        requests.push(api.get("/api/faculty"));
      }
      const responses = await Promise.all(requests);
      setStudents(responses[0].data);
      setDepartmentsList(responses[1].data);
      setSubjects(responses[2].data);
      if (isAdmin && responses[3]) {
        setFacultyList(responses[3].data);
      }
      setSubjectDeptId((prev) =>
        !prev && responses[1].data.length > 0
          ? String(responses[1].data[0].id)
          : prev
      );
      setError("");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load academic records."));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    const requests = [
      api.get("/api/students"),
      api.get("/api/departments"),
      api.get("/api/subjects"),
    ];
    if (isAdmin) {
      requests.push(api.get("/api/faculty"));
    }

    Promise.all(requests)
      .then((responses) => {
        if (!active) return;
        setStudents(responses[0].data);
        setDepartmentsList(responses[1].data);
        setSubjects(responses[2].data);
        if (isAdmin && responses[3]) {
          setFacultyList(responses[3].data);
        }
        if (responses[1].data.length > 0) {
          setSubjectDeptId((prev) => prev || String(responses[1].data[0].id));
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load academic records."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setActionMessage("");
    setError("");
    try {
      await api.post("/api/departments", {
        department_name: deptName.trim(),
        department_code: deptCode.trim(),
      });
      setDeptName("");
      setDeptCode("");
      setActionMessage("Department created successfully.");
      await loadAcademics();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to create department."));
    }
  };

  const handleDeleteDepartment = async (deptId) => {
    setActionMessage("");
    setError("");
    try {
      await api.delete(`/api/departments/${deptId}`);
      setActionMessage("Department removed.");
      await loadAcademics();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to delete department."));
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setActionMessage("");
    setError("");
    try {
      await api.post("/api/subjects", {
        subject_name: subjectName.trim(),
        subject_code: subjectCode.trim(),
        department_id: Number(subjectDeptId),
        semester: Number(subjectSemester),
        faculty_id: subjectFacultyId ? Number(subjectFacultyId) : null,
      });
      setSubjectName("");
      setSubjectCode("");
      setSubjectFacultyId("");
      setActionMessage("Subject created successfully.");
      await loadAcademics();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to create subject."));
    }
  };

  const handleAssignFaculty = async (subjectId, facultyId) => {
    setActionMessage("");
    setError("");
    try {
      await api.patch(`/api/subjects/${subjectId}/assign`, {
        faculty_id: facultyId ? Number(facultyId) : null,
      });
      setActionMessage("Faculty assignment updated.");
      await loadAcademics();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to assign faculty."));
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    setActionMessage("");
    setError("");
    try {
      await api.delete(`/api/subjects/${subjectId}`);
      setActionMessage("Subject deleted.");
      await loadAcademics();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to delete subject."));
    }
  };

  const averageCGPA = students.length
    ? (
        students.reduce((total, student) => total + Number(student.cgpa), 0) /
        students.length
      ).toFixed(2)
    : "0.00";

  const highestCGPA = students.length
    ? Math.max(...students.map((student) => Number(student.cgpa))).toFixed(2)
    : "0.00";

  const excellentStudents = students.filter(
    (student) => Number(student.cgpa) >= 8
  ).length;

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

  const departmentCodes = [
    ...new Set(students.map((student) => student.department_code)),
  ];

  const departmentChartData = departmentCodes.map((code) => {
    const deptStudents = students.filter((s) => s.department_code === code);
    const avg =
      deptStudents.reduce((sum, s) => sum + Number(s.cgpa), 0) /
      deptStudents.length;
    return {
      department: code,
      cgpa: Number(avg.toFixed(2)),
    };
  });

  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      student.full_name.toLowerCase().includes(query) ||
      student.enrollment_number.toLowerCase().includes(query);

    const matchesDepartment =
      department === "All" || student.department_code === department;

    const matchesPerformance =
      performance === "All" ||
      getPerformance(student.cgpa) === performance;

    return matchesSearch && matchesDepartment && matchesPerformance;
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Academic Performance
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Analyze student grades, manage departments and assign faculty to subjects.
        </p>
      </div>

      {error && (
        <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="bg-[#E2F5ED] text-[#168B73] rounded-xl p-4 text-sm">
          {actionMessage}
        </div>
      )}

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
      <DepartmentChart data={departmentChartData} />

      {/* Admin Curriculum & Department Management */}
      {isAdmin && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Departments */}
          <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <Building2 size={20} className="text-[#7C5CC4]" />
              <h2 className="text-lg font-semibold text-[#242238]">
                Manage Departments
              </h2>
            </div>

            <form
              onSubmit={handleCreateDepartment}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                type="text"
                placeholder="Department Name"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                required
                className="sm:col-span-2 bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Code"
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  required
                  className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
                <button
                  type="submit"
                  aria-label="Add department"
                  className="bg-[#7C5CC4] text-white px-3.5 rounded-xl hover:bg-[#6847B2] cursor-pointer"
                >
                  <Plus size={18} />
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {departmentsList.map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between bg-[#F8F7FC] rounded-xl px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-semibold text-[#242238]">
                      {dept.department_code}
                    </span>
                    <span className="text-[#77738B] ml-2">
                      {dept.department_name}
                    </span>
                  </div>
                  <button
                    aria-label={`Delete ${dept.department_code}`}
                    onClick={() => handleDeleteDepartment(dept.id)}
                    className="text-[#8B879D] hover:text-[#C54F6C] cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Subjects & Faculty Assignment */}
          <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <BookOpen size={20} className="text-[#7C5CC4]" />
              <h2 className="text-lg font-semibold text-[#242238]">
                Subjects & Faculty Assignment
              </h2>
            </div>

            <form
              onSubmit={handleCreateSubject}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input
                type="text"
                placeholder="Subject Name"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                required
                className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Subject Code (e.g. CS504)"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                required
                className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
              />
              <select
                value={subjectDeptId}
                onChange={(e) => setSubjectDeptId(e.target.value)}
                required
                className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
              >
                {departmentsList.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.department_code}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={subjectSemester}
                  onChange={(e) => setSubjectSemester(e.target.value)}
                  required
                  placeholder="Sem"
                  className="w-20 bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
                />
                <select
                  value={subjectFacultyId}
                  onChange={(e) => setSubjectFacultyId(e.target.value)}
                  className="flex-1 bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
                >
                  <option value="">Unassigned</option>
                  {facultyList.map((fac) => (
                    <option key={fac.id} value={fac.id}>
                      {fac.full_name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  aria-label="Add subject"
                  className="bg-[#7C5CC4] text-white px-3.5 rounded-xl hover:bg-[#6847B2] cursor-pointer"
                >
                  <Plus size={18} />
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {subjects.map((subj) => (
                <div
                  key={subj.id}
                  className="flex flex-wrap items-center justify-between gap-2 bg-[#F8F7FC] rounded-xl px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#242238]">
                      {subj.subject_code} — {subj.subject_name}
                    </p>
                    <p className="text-xs text-[#8B879D]">
                      {subj.department_code} • Sem {subj.semester}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Assign faculty for ${subj.subject_name}`}
                      value={subj.faculty_id ? String(subj.faculty_id) : ""}
                      onChange={(e) =>
                        handleAssignFaculty(subj.id, e.target.value)
                      }
                      className="bg-white border border-[#EEEAF5] rounded-lg px-2.5 py-1.5 text-xs outline-none"
                    >
                      <option value="">Unassigned</option>
                      {facultyList.map((fac) => (
                        <option key={fac.id} value={fac.id}>
                          {fac.full_name}
                        </option>
                      ))}
                    </select>

                    <button
                      aria-label={`Delete ${subj.subject_name}`}
                      onClick={() => handleDeleteSubject(subj.id)}
                      className="text-[#8B879D] hover:text-[#C54F6C] cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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

            {departmentCodes.map((dept) => (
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
          {loading
            ? "Loading academic records..."
            : `Showing ${filteredStudents.length} of ${students.length} students`}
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
                      {student.full_name}
                    </p>

                    <p className="text-xs text-[#8B879D] mt-1">
                      {student.enrollment_number}
                    </p>
                  </td>

                  <td className="p-4 text-sm text-[#77738B]">
                    {student.department_code}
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
                            width: `${Number(student.cgpa) * 10}%`,
                          }}
                        />

                      </div>

                      <span className="text-sm font-medium">
                        {Number(student.cgpa).toFixed(2)}
                      </span>

                    </div>

                  </td>

                  {/* Performance Status */}
                  <td className="p-4">

                    <span
                      className={`px-3 py-1.5 rounded-full
                        text-xs font-medium
                        ${performanceStyles[getPerformance(student.cgpa)]}`}
                    >
                      {getPerformance(student.cgpa)}
                    </span>

                  </td>

                </tr>
              ))}

              {!loading && filteredStudents.length === 0 && (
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
