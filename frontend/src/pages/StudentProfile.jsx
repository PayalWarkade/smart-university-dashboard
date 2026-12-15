import { useEffect, useState } from "react";
import {
  User,
  Mail,
  GraduationCap,
  ShieldCheck,
  LogOut,
  CalendarDays,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function StudentProfile({ isFaculty = false }) {
  const { profile, user, role, logout } = useAuth();
  const [details, setDetails] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadProfileDetails() {
      try {
        const endpoint = isFaculty ? "/api/faculty/me" : "/api/students/me";
        const res = await api.get(endpoint);
        if (active) setDetails(res.data);
      } catch {
        // Fallback to basic user info if profile lookup fails
      }
    }
    loadProfileDetails();
    return () => {
      active = false;
    };
  }, [isFaculty]);

  const fullName =
    details?.full_name || profile?.full_name || (isFaculty ? "Faculty" : "Student");

  const email = details?.email || profile?.email || user?.email || "Not available";

  const roleLabel =
    role === "student"
      ? "Student"
      : role === "faculty"
      ? "Faculty"
      : role || "User";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      alert("Logout failed: " + error.message);
    }
  };

  const personalInformation = [
    {
      label: "Full Name",
      value: fullName,
      icon: User,
    },
    {
      label: "Email Address",
      value: email,
      icon: Mail,
    },
    {
      label: "Account Role",
      value: roleLabel,
      icon: ShieldCheck,
    },
    {
      label: "Member Since",
      value: joinedDate,
      icon: CalendarDays,
    },
  ];

  const academicInformation = isFaculty
    ? [
        {
          label: "Employee ID",
          value: details?.employee_id || "—",
        },
        {
          label: "Department",
          value: details?.department_name || "—",
        },
        {
          label: "Designation",
          value: details?.designation || "—",
        },
        {
          label: "Assigned Subjects",
          value:
            details?.assigned_subjects_count !== undefined
              ? String(details.assigned_subjects_count)
              : "—",
        },
      ]
    : [
        {
          label: "Enrollment Number",
          value: details?.enrollment_number || "—",
        },
        {
          label: "Department",
          value: details?.department_name || "—",
        },
        {
          label: "Semester",
          value: details?.semester ? `Semester ${details.semester}` : "—",
        },
        {
          label: "Section",
          value: details?.section ? `Section ${details.section}` : "—",
        },
      ];

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          My Profile
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          View your account details and academic profile information.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">

        <div className="flex items-center gap-5">

          <div className="w-20 h-20 shrink-0 rounded-full bg-[#EDE7FA] text-[#7C5CC4] flex items-center justify-center text-2xl font-bold">
            {initials || "US"}
          </div>

          <div>

            <h2 className="text-2xl font-bold text-[#242238]">
              {fullName}
            </h2>

            <p className="text-sm text-[#8B879D] mt-1">
              {email}
            </p>

            <span className="inline-block mt-3 px-3 py-1 rounded-full bg-[#EDE7FA] text-[#7C5CC4] text-xs font-semibold">
              {roleLabel} Account
            </span>

          </div>

        </div>

      </div>

      {/* Information Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Personal Information */}
        <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <User className="text-[#7C5CC4]" />

            <h2 className="text-lg font-semibold">
              Account Information
            </h2>
          </div>

          <div className="space-y-4">

            {personalInformation.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-4 bg-[#F8F7FC] rounded-xl p-4"
                >

                  <div className="p-2.5 rounded-lg bg-[#EDE7FA] text-[#7C5CC4]">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-xs text-[#8B879D]">
                      {item.label}
                    </p>

                    <p className="text-sm font-semibold text-[#242238] mt-1 break-all">
                      {item.value}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* Academic Information */}
        <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <GraduationCap className="text-[#7C5CC4]" />

            <h2 className="text-lg font-semibold">
              {isFaculty ? "Faculty Details" : "Academic Details"}
            </h2>
          </div>

          <div className="space-y-4">

            {academicInformation.map((item) => (

              <div
                key={item.label}
                className="flex justify-between gap-4 bg-[#F8F7FC] rounded-xl p-4 text-sm"
              >

                <span className="text-[#8B879D]">
                  {item.label}
                </span>

                <span className="font-medium text-[#242238] text-right">
                  {item.value}
                </span>

              </div>

            ))}

          </div>

          <p className="text-xs text-[#8B879D] mt-5">
            {details?.phone ? `Contact: ${details.phone}` : ""}
          </p>

        </div>

      </div>

      {/* Account Security */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            Account Security
          </h2>
        </div>

        <div className="flex items-center gap-4 bg-green-50 border border-green-100 rounded-xl p-4">

          <ShieldCheck
            size={22}
            className="text-green-600 shrink-0"
          />

          <div>

            <h3 className="text-sm font-semibold text-green-700">
              Authenticated Account
            </h3>

            <p className="text-xs text-green-600 mt-1">
              You are signed in using local JWT authentication.
            </p>

          </div>

        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 mt-6 px-5 py-3 border border-red-200 text-red-500 rounded-xl hover:bg-red-50 transition-all cursor-pointer text-sm"
        >

          <LogOut size={18} />

          Logout from Account

        </button>

      </div>

    </div>
  );
}

export default StudentProfile;
