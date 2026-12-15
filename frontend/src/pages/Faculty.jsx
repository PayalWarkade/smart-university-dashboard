import { useCallback, useEffect, useState } from "react";

import {
  Users,
  Building2,
  UserCheck,
  Search,
  Eye,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api, { extractErrorMessage } from "../services/api";

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
  employee_id: "",
  department_id: "",
  designation: "Assistant Professor",
  phone: "",
  status: "Active",
};

function Faculty() {
  const [facultyData, setFacultyData] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [facRes, deptRes] = await Promise.all([
        api.get("/api/faculty"),
        api.get("/api/departments"),
      ]);
      setFacultyData(facRes.data);
      setDepartmentsList(deptRes.data);
      setError("");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load faculty directory."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/api/faculty"), api.get("/api/departments")])
      .then(([facRes, deptRes]) => {
        if (!active) return;
        setFacultyData(facRes.data);
        setDepartmentsList(deptRes.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            extractErrorMessage(err, "Failed to load faculty directory.")
          );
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
    setEditingFaculty(null);
    setFormData({
      ...emptyForm,
      department_id: departmentsList[0] ? String(departmentsList[0].id) : "",
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (faculty) => {
    setEditingFaculty(faculty);
    setFormData({
      full_name: faculty.full_name,
      email: faculty.email,
      password: "",
      employee_id: faculty.employee_id,
      department_id: String(faculty.department_id),
      designation: faculty.designation,
      phone: faculty.phone || "",
      status: faculty.status,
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
        email: formData.email.trim(),
        employee_id: formData.employee_id.trim(),
        department_id: Number(formData.department_id),
        designation: formData.designation.trim(),
        phone: formData.phone.trim() || null,
        status: formData.status,
      };
      if (!editingFaculty) {
        payload.password = formData.password.trim() || "Faculty@123";
        await api.post("/api/faculty", payload);
      } else {
        await api.put(`/api/faculty/${editingFaculty.id}`, payload);
      }
      setShowModal(false);
      await fetchData();
    } catch (err) {
      setFormError(extractErrorMessage(err, "Unable to save faculty member."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (faculty) => {
    const confirmed = window.confirm(
      `Delete faculty member ${faculty.full_name} (${faculty.employee_id})?`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/api/faculty/${faculty.id}`);
      await fetchData();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to delete faculty member."));
    }
  };

  const departments = [
    ...new Set(facultyData.map((faculty) => faculty.department_code)),
  ];

  const activeFaculty = facultyData.filter(
    (faculty) => faculty.status === "Active"
  ).length;

  const filteredFaculty = facultyData.filter((faculty) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      faculty.full_name.toLowerCase().includes(query) ||
      faculty.employee_id.toLowerCase().includes(query) ||
      faculty.email.toLowerCase().includes(query);

    const matchesDepartment =
      department === "All" || faculty.department_code === department;

    const matchesStatus = status === "All" || faculty.status === status;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#242238]">
            Faculty Management
          </h1>

          <p className="text-sm text-[#8B879D] mt-2">
            View and manage university faculty members.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-[#7C5CC4] text-white
                     px-5 py-3 rounded-xl text-sm font-medium
                     hover:bg-[#6847B2] transition cursor-pointer"
        >
          <Plus size={18} />
          Add Faculty
        </button>
      </div>

      {error && (
        <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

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

            {departmentsList.map((dept) => (
              <option key={dept.id} value={dept.department_code}>
                {dept.department_code}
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
            {loading
              ? "Loading..."
              : `${filteredFaculty.length} faculty members`}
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

                        {faculty.full_name
                          .replace(/^Dr\.\s*/, "")
                          .split(" ")
                          .slice(0, 2)
                          .map((word) => word[0])
                          .join("")}

                      </div>

                      <div>

                        <p className="font-semibold text-[#242238]">
                          {faculty.full_name}
                        </p>

                        <p className="text-xs text-[#8B879D] mt-1">
                          {faculty.employee_id}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="p-4">
                    {faculty.department_code}
                  </td>

                  <td className="p-4">
                    {faculty.designation}
                  </td>

                  <td className="p-4">
                    {faculty.assigned_subjects_count}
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
                    <div className="flex items-center gap-2">
                      <button
                        aria-label={`View ${faculty.full_name}`}
                        onClick={() => setSelectedFaculty(faculty)}
                        className="p-2 rounded-lg bg-[#EDE7FA] text-[#7C5CC4] hover:bg-[#DCD0F5] cursor-pointer"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        aria-label={`Edit ${faculty.full_name}`}
                        onClick={() => openEditModal(faculty)}
                        className="p-2 rounded-lg bg-[#F8F7FC] text-[#242238] hover:bg-[#EDE7FA] cursor-pointer"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        aria-label={`Delete ${faculty.full_name}`}
                        onClick={() => handleDelete(faculty)}
                        className="p-2 rounded-lg bg-[#FCE7EB] text-[#C54F6C] hover:bg-[#F9D2DA] cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Empty State */}
        {!loading && filteredFaculty.length === 0 && (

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
                ["Faculty Name", selectedFaculty.full_name],
                ["Employee ID", selectedFaculty.employee_id],
                ["Email", selectedFaculty.email],
                ["Department", selectedFaculty.department_name],
                ["Designation", selectedFaculty.designation],
                ["Phone", selectedFaculty.phone || "Not provided"],
                ["Assigned Subjects", selectedFaculty.assigned_subjects_count],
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

      {/* Add / Edit Faculty Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white rounded-2xl p-6 w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#242238]">
                {editingFaculty ? "Edit Faculty" : "Add Faculty Member"}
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
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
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
                    required
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  />
                </div>

                {!editingFaculty && (
                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Initial Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Default: Faculty@123"
                      minLength={6}
                      className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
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
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  >
                    {departmentsList.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.department_code} - {dept.department_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Designation
                  </label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  />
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
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-2.5 text-sm outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                  </select>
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
                    : editingFaculty
                    ? "Update Faculty"
                    : "Create Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Faculty;
