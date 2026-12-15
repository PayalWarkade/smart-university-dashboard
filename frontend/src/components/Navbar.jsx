import { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  admin: "Administrator",
  faculty: "Faculty",
  student: "Student",
};

const ROLE_INITIALS = {
  admin: "AD",
  faculty: "FA",
  student: "ST",
};

function Navbar() {
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { profile, role } = useAuth();

  const roleLabel = ROLE_LABELS[role] ?? "User";
  const initials = ROLE_INITIALS[role] ?? "US";
  const displayName = profile?.full_name || roleLabel;
  const profilePath =
    role === "faculty"
      ? "/faculty/profile"
      : role === "student"
      ? "/student/profile"
      : "/admin";

  return (
    <header className="sticky top-0 z-30 bg-white
                       border-b border-[#EEEAF5]
                       px-6 py-4">

      <div className="flex items-center justify-between gap-4">

        {/* Page Title */}
        <div>
          <h2 className="text-lg font-semibold text-[#242238]">
            Dashboard
          </h2>

          <p className="text-xs text-[#8B879D]">
            Academic Management
          </p>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-5">

          {/* Search Bar */}
          <div className="hidden md:flex items-center gap-3
                          bg-[#F8F7FC] border border-[#EEEAF5]
                          rounded-xl px-4 py-2.5">

            <Search size={18} className="text-[#8B879D]" />

            <input
              type="text"
              placeholder="Search anything..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none
                         text-sm text-[#242238] w-44
                         placeholder:text-[#8B879D]"
            />
          </div>

          {/* Notifications */}
          <div className="relative">

            <button
              aria-label="Notifications"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="p-2.5 rounded-xl
                         hover:bg-[#F8F7FC] transition"
            >
              <Bell size={21} className="text-[#77738B]" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-3 w-64
                              bg-white border border-[#EEEAF5]
                              rounded-xl shadow-lg p-4">

                <h3 className="font-semibold text-[#242238]">
                  Notifications
                </h3>

                <p className="text-sm text-[#8B879D] mt-3">
                  No new notifications.
                </p>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-9 w-px bg-[#EEEAF5]" />

          {/* Profile */}
          <div className="relative">

            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full
                              bg-[#EDE7FA] text-[#7C5CC4]
                              flex items-center justify-center
                              font-semibold">
                {initials}
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-[#242238]">
                  {displayName}
                </p>

                <p className="text-xs text-[#8B879D]">
                  {roleLabel}
                </p>
              </div>

              <ChevronDown
                size={16}
                className="text-[#8B879D]"
              />
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 mt-3 w-48
                              bg-white rounded-xl shadow-lg
                              border border-[#EEEAF5] p-2">

                <Link
                  to={profilePath}
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3
                             px-3 py-2 text-sm text-[#77738B]
                             rounded-lg hover:bg-[#F8F7FC]"
                >
                  <User size={17} />
                  {role === "admin" ? "Admin Overview" : "My Profile"}
                </Link>

                {role === "admin" && (
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2
                               text-sm text-[#77738B]
                               rounded-lg hover:bg-[#F8F7FC]"
                  >
                    <Settings size={17} />
                    Settings
                  </Link>
                )}

              </div>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;