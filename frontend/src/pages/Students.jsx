import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";

import api, { extractErrorMessage } from "../services/api";

const riskStyles = {
  Low: "bg-[#E2F5ED] text-[#168B73]",
  Medium: "bg-[#FFF1DB] text-[#B7791F]",
  High: "bg-[#FCE7EB] text-[#C54F6C]",
};

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
  enrollment_number: "",
  department_id: "",
  semester: "1",
  section: "A",
  cgpa: "0",
  phone: "",
  address: "",
};

function Students() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [risk, setRisk] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [studentsRes, deptsRes] = await Promise.all([
        api.get("/api/students"),
        api.get("/api/departments"),
      ]);
      setStudents(studentsRes.data);
      setDepartments(deptsRes.data);
      setError("");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load students."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/api/students"), api.get("/api/departments")])
      .then(([studentsRes, deptsRes]) => {
        if (!active) return;
        setStudents(studentsRes.data);
        setDepartments(deptsRes.data);
      })
      .catch((err) => {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load students."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingStudent(null);
    setFormData({
      ...emptyForm,
      department_id: departments[0] ? String(departments[0].id) : "",
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormData({
      full_name: student.full_name || "",
      email: student.email || "",
      password: "",
      enrollment_number: student.enrollment_number || "",
      department_id: String(student.department_id),
      semester: String(student.semester),
      section: student.section || "A",
      cgpa: String(student.cgpa ?? 0),
      phone: student.phone || "",
      address: student.address || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");

    try {
      const payload = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim() || null,
        enrollment_number: formData.enrollment_number.trim(),
        department_id: Number(formData.department_id),
        semester: Number(formData.semester),
        section: formData.section.trim() || "A",
        cgpa: Number(formData.cgpa || 0),
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
      };

      if (!editingStudent && formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      if (editingStudent) {
        await api.put(`/api/students/${editingStudent.id}`, payload);
      } else {
        await api.post("/api/students", payload);
      }

      setShowModal(false);
      await fetchData();
    } catch (err) {
      setFormError(extractErrorMessage(err, "Unable to save student."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Delete student ${student.full_name} (${student.enrollment_number})?`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/api/students/${student.id}`);
      await fetchData();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to delete student."));
    }
  };

  // Filter student records
  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      student.full_name.toLowerCase().includes(query) ||
      student.enrollment_number.toLowerCase().includes(query) ||
      (student.email && student.email.toLowerCase().includes(query));

    const matchesDepartment =
      department === "All" || student.department_code === department;

    const matchesRisk = risk === "All" || student.risk_level === risk;

    return matchesSearch && matchesDepartment && matchesRisk;
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#242238]">
            Student Management
          </h1>

          <p className="text-sm text-[#8B879D] mt-2">
            View and manage university student records.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-[#7C5CC4] text-white
                     px-5 py-3 rounded-xl text-sm font-medium
                     hover:bg-[#6847B2] transition cursor-pointer"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {error && (
        <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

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
              placeholder="Search by name, enrollment ID or email..."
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
            {departments.map((dept) => (
              <option key={dept.id} value={dept.department_code}>
                {dept.department_code}
              </option>
            ))}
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
          {loading
            ? "Loading students..."
            : `Showing ${filteredStudents.length} of ${students.length} students`}
        </p>

        {/* Student Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-[#F8F7FC]">
              <tr className="text-xs text-[#8B879D]">
                <th className="p-4 font-medium">Student</th>
                <th className="p-4 font-medium">Department</th>
                <th className="p-4 font-medium">Sem / Sec</th>
                <th className="p-4 font-medium">Attendance</th>
                <th className="p-4 font-medium">CGPA</th>
                <th className="p-4 font-medium">Risk Status</th>
                <th className="p-4 font-medium">Actions</th>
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

                        {student.full_name
                          .split(" ")
                          .slice(0, 2)
                          .map((word) => word[0])
                          .join("")}

                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {student.full_name}
                        </p>

                        <p className="text-xs text-[#8B879D] mt-1">
                          {student.enrollment_number}
                          {student.email ? ` • ${student.email}` : ""}
                        </p>
                      </div>

                    </div>
                  </td>

                  <td className="p-4 text-sm text-[#77738B]">
                    {student.department_code}
                  </td>

                  <td className="p-4 text-sm text-[#77738B]">
                    Sem {student.semester} • {student.section}
                  </td>

                  <td className={`p-4 text-sm font-medium ${
                    student.attendance_percentage < 75
                      ? "text-[#C54F6C]"
                      : "text-[#168B73]"
                  }`}>
                    {student.attendance_percentage}%
                  </td>

                  <td className="p-4 text-sm">
                    {Number(student.cgpa).toFixed(2)}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1.5 rounded-full
                                      text-xs font-medium
                                      ${riskStyles[student.risk_level] || riskStyles.Low}`}>
                      {student.risk_level} Risk
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        aria-label={`Edit ${student.full_name}`}
                        onClick={() => openEditModal(student)}
                        className="p-2 rounded-lg bg-[#EDE7FA] text-[#7C5CC4] hover:bg-[#DCD0F5] cursor-pointer"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        aria-label={`Delete ${student.full_name}`}
                        onClick={() => handleDelete(student)}
                        className="p-2 rounded-lg bg-[#FCE7EB] text-[#C54F6C] hover:bg-[#F9D2DA] cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}

              {/* Empty State */}
              {!loading && filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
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

      {/* Add / Edit Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white rounded-2xl p-6 w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#242238]">
                {editingStudent ? "Edit Student" : "Add New Student"}
              </h2>

              <button
                aria-label="Close modal"
                onClick={() => setShowModal(false)}
                className="text-[#8B879D] hover:text-[#242238] cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            {formError && (
              <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-3 text-sm mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#A78BFA]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Enrollment Number
                  </label>
                  <input
                    type="text"
                    name="enrollment_number"
                    value={formData.enrollment_number}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#A78BFA]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@unismart.edu"
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#A78BFA]"
                  />
                </div>

                {!editingStudent && (
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Initial Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Default: Student@123"
                      minLength={6}
                      className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#A78BFA]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Department
                  </label>
                  <select
                    name="department_id"
                    value={formData.department_id}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#A78BFA]"
                  >
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.department_code} - {dept.department_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Sem
                    </label>
                    <input
                      type="number"
                      name="semester"
                      min={1}
                      max={12}
                      value={formData.semester}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Sec
                    </label>
                    <input
                      type="text"
                      name="section"
                      value={formData.section}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      CGPA
                    </label>
                    <input
                      type="number"
                      name="cgpa"
                      min={0}
                      max={10}
                      step="0.01"
                      value={formData.cgpa}
                      onChange={handleChange}
                      className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-3 py-2.5 text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Phone
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#F8F7FC] text-[#77738B] text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#7C5CC4] text-white text-sm font-medium hover:bg-[#6847B2] cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingStudent
                    ? "Update Student"
                    : "Create Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
