import {
  GraduationCap,
  LayoutDashboard,
  Users,
  CalendarCheck,
  BookOpen,
  ChartNoAxesCombined,
  BrainCircuit,
  Megaphone,
  Settings,
  LogOut,
  User,
  UserRound,
  ClipboardList,
  Calculator,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { profile, role, logout } = useAuth();
  const navigate = useNavigate();

  // Admin Navigation Menu
  const adminMenu = [
    {
      name: "Overview",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Students",
      path: "/students",
      icon: Users,
    },
    {
      name: "Attendance",
      path: "/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Academics",
      path: "/academics",
      icon: BookOpen,
    },
    {
      name: "Marks Management",
      path: "/marks-management",
      icon: ClipboardList,
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: ChartNoAxesCombined,
    },
    {
      name: "Risk Prediction",
      path: "/risk-prediction",
      icon: BrainCircuit,
    },
    {
      name: "Announcements",
      path: "/announcements",
      icon: Megaphone,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
    {
      name: "Faculty",
      path: "/faculty-management",
      icon: UserRound,
    },
  ];

  // Faculty Navigation Menu
  const facultyMenu = [
    {
      name: "Overview",
      path: "/faculty",
      icon: LayoutDashboard,
    },
    {
      name: "Attendance",
      path: "/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Academics",
      path: "/academics",
      icon: BookOpen,
    },
    {
      name: "Marks Management",
      path: "/marks-management",
      icon: ClipboardList,
    },
    {
      name: "Risk Prediction",
      path: "/risk-prediction",
      icon: BrainCircuit,
    },
    {
      name: "My Profile",
      path: "/faculty/profile",
      icon: User,
    },
  ];

  // Student Navigation Menu
  const studentMenu = [
    {
      name: "Overview",
      path: "/student",
      icon: LayoutDashboard,
    },
    {
      name: "My Attendance",
      path: "/student/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Attendance Planner",
      path: "/student/attendance-planner",
      icon: Calculator,
    },
    {
      name: "My Academics",
      path: "/student/academics",
      icon: BookOpen,
    },
    {
      name: "My Risk Analysis",
      path: "/student/risk",
      icon: BrainCircuit,
    },
    {
      name: "Announcements",
      path: "/student/announcements",
      icon: Megaphone,
    },
    {
      name: "My Profile",
      path: "/student/profile",
      icon: User,
    },
  ];

  // Select Menu According to User Role
  const menuByRole = {
    admin: adminMenu,
    faculty: facultyMenu,
    student: studentMenu,
  };

  const menuItems = menuByRole[role] ?? [];

  const roleLabels = {
    admin: "Administrator",
    faculty: "Faculty",
    student: "Student",
  };

  const roleLabel = roleLabels[role] ?? "User";

  const initials = {
    admin: "AD",
    faculty: "FA",
    student: "ST",
  };

  // Logout Functionality
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      alert("Logout failed: " + error.message);
    }
  };

  return (
    <aside className="w-64 h-screen sticky top-0 bg-white border-r border-[#EEEAF5] flex flex-col p-5 overflow-y-auto shrink-0">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-[#EDE7FA] p-3 rounded-xl">
          <GraduationCap
            size={26}
            className="text-[#7C5CC4]"
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-[#242238]">
            UniSmart
          </h1>

          <p className="text-xs text-[#8B879D]">
            {roleLabel} Portal
          </p>
        </div>
      </div>

      {/* Navigation */}
      <p className="text-xs font-semibold text-[#8B879D] mb-4 tracking-wider">
        MAIN MENU
      </p>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3
                rounded-xl text-sm transition-all
                ${
                  isActive
                    ? "bg-[#EDE7FA] text-[#7C5CC4] font-semibold"
                    : "text-[#625D73] hover:bg-[#F8F7FC]"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="mt-auto pt-6">
        <div className="border-t border-[#EEEAF5] pt-5">

          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 shrink-0 rounded-full bg-[#EDE7FA] text-[#7C5CC4] flex items-center justify-center font-semibold">
              {initials[role] ?? "US"}
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#242238] truncate">
                {profile?.full_name || roleLabel}
              </h3>

              <p className="text-xs text-[#8B879D]">
                {roleLabel}
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all cursor-pointer text-sm"
          >
            <LogOut size={20} />
            Logout
          </button>

        </div>
      </div>

    </aside>
  );
}

export default Sidebar;