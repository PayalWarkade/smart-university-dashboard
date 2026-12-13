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

function StudentProfile({ isFaculty = false }) {
  const { profile, user, role, logout } = useAuth();

  const navigate = useNavigate();

  // Actual authenticated user information

  const fullName = profile?.full_name || "Student";

  const email = profile?.email || user?.email || "Not available";

  
    const roleLabel =
  role === "student"
    ? "Student"
    : role === "faculty"
    ? "Faculty"
    : role || "User";

  // Generate initials from the user's name

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  // Format account creation date

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  // Logout functionality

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

  // Academic details will be fetched later

  const academicInformation = isFaculty
  ? [
      {
        label: "Employee ID",
        value: "Not connected yet",
      },
      {
        label: "Department",
        value: "Not connected yet",
      },
      {
        label: "Designation",
        value: "Not connected yet",
      },
      {
        label: "Assigned Subjects",
        value: "Not connected yet",
      },
    ]
  : [
      {
        label: "Enrollment Number",
        value: "Not connected yet",
      },
      {
        label: "Department",
        value: "Not connected yet",
      },
      {
        label: "Semester",
        value: "Not connected yet",
      },
      {
        label: "Section",
        value: "Not connected yet",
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
          View your personal information and account details.
        </p>
      </div>

      {/* Profile Banner */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl overflow-hidden">

        <div className="h-32 bg-gradient-to-r from-[#DCD0F5] via-[#EDE7FA] to-[#C4B5FD]" />

        <div className="px-6 pb-6">

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">

            {/* Profile Avatar */}

            <div className="w-24 h-24 -mt-10 rounded-full bg-[#EDE7FA] border-4 border-white flex items-center justify-center text-3xl font-bold text-[#7C5CC4] relative">

              {initials}

            </div>

            <div className="pt-3">

              <h2 className="text-2xl font-bold text-[#242238]">
                {fullName}
              </h2>

              <p className="text-sm text-[#8B879D] mt-1 break-all">
                {email}
              </p>

              <span className="inline-block mt-3 px-4 py-1.5 rounded-full bg-[#EDE7FA] text-[#7C5CC4] text-xs font-semibold">

                {roleLabel}

              </span>

            </div>

          </div>

        </div>

      </div>

      {/* Personal Information */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <User className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold text-[#242238]">
            Personal Information
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {personalInformation.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label}>

                <p className="text-sm font-medium text-[#625D73] mb-2">
                  {item.label}
                </p>

                <div className="flex items-center gap-3 bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-4">

                  <Icon
                    size={18}
                    className="text-[#7C5CC4] shrink-0"
                  />

                  <span className="text-sm text-[#242238] break-all">
                    {item.value}
                  </span>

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

         <h2 className="text-lg font-semibold text-[#242238]">
  {isFaculty ? "Professional Information" : "Academic Information"}
</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {academicInformation.map((item) => (

            <div key={item.label}>

              <p className="text-sm font-medium text-[#625D73] mb-2">
                {item.label}
              </p>

              <div className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl p-4 text-sm text-[#8B879D]">

                {item.value}

              </div>

            </div>

          ))}

        </div>

        <p className="text-xs text-[#8B879D] mt-5">
          Academic details will be available after database
          integration.
        </p>

      </div>

      {/* Account Security */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-4">

          <ShieldCheck className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            Account Security
          </h2>

        </div>

        <div className="bg-green-50 rounded-xl p-4 flex items-center gap-3">

          <ShieldCheck
            size={22}
            className="text-green-600 shrink-0"
          />

          <div>

            <h3 className="text-sm font-semibold text-green-700">
              Authenticated Account
            </h3>

            <p className="text-xs text-green-600 mt-1">
              You are signed in through Supabase Authentication.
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