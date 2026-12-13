import { useState } from "react";

import {
  User,
  Bell,
  SlidersHorizontal,
  Save,
  RotateCcw,
  CheckCircle,
} from "lucide-react";

const defaultSettings = {
  name: "Administrator",
  email: "admin@university.edu",
  university: "Smart University",
  attendanceThreshold: 75,
  attendanceAlerts: true,
  riskAlerts: true,
  emailNotifications: false,
};

function Settings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(
        "university-settings"
      );

      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : { ...defaultSettings };
    } catch {
      return { ...defaultSettings };
    }
  });

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
    setError("");
  };

  // Save settings
  const handleSave = (e) => {
    e.preventDefault();

    try {
      localStorage.setItem(
        "university-settings",
        JSON.stringify(settings)
      );

      setSaved(true);
      setError("");
    } catch {
      setError("Unable to save settings.");
    }
  };

  // Reset settings
  const handleReset = () => {
    setSettings({ ...defaultSettings });
    setSaved(false);
    setError("");
  };

  const inputClass =
    "w-full bg-[#F8F7FC] border border-[#EEEAF5] " +
    "rounded-xl px-4 py-3 text-sm outline-none " +
    "focus:border-[#A78BFA] transition";

  const notifications = [
    {
      name: "attendanceAlerts",
      title: "Attendance Alerts",
      description:
        "Notify when student attendance is low.",
    },
    {
      name: "riskAlerts",
      title: "Academic Risk Alerts",
      description:
        "Notify when students require academic support.",
    },
    {
      name: "emailNotifications",
      title: "Email Notifications",
      description:
        "Receive university updates via email.",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Settings
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Manage your account and university preferences.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6"
      >

        {/* Profile Settings */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <User size={22} color="#7C5CC4" />

            <h2 className="text-lg font-semibold">
              Profile Settings
            </h2>
          </div>

          <div className="flex items-center gap-4 mb-8">

            <div className="w-16 h-16 rounded-full
                            bg-[#EDE7FA] text-[#7C5CC4]
                            flex items-center justify-center
                            text-xl font-bold">

              {settings.name
                .trim()
                .split(/\s+/)
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}

            </div>

            <div>
              <h3 className="font-semibold text-[#242238]">
                {settings.name}
              </h3>

              <p className="text-sm text-[#8B879D]">
                University Administrator
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium mb-2"
              >
                Full Name
              </label>

              <input
                id="name"
                name="name"
                value={settings.name}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium mb-2"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="university"
                className="block text-sm font-medium mb-2"
              >
                University Name
              </label>

              <input
                id="university"
                name="university"
                value={settings.university}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium mb-2"
              >
                Role
              </label>

              <input
                id="role"
                value="Administrator"
                disabled
                className={`${inputClass} opacity-60`}
              />
            </div>

          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">

            <Bell size={22} color="#7C5CC4" />

            <h2 className="text-lg font-semibold">
              Notification Preferences
            </h2>

          </div>

          <div className="space-y-6">

            {notifications.map((item) => (
              <div
                key={item.name}
                className="flex items-center
                           justify-between gap-4"
              >

                <div>
                  <label
                    htmlFor={item.name}
                    className="text-sm font-medium text-[#242238]"
                  >
                    {item.title}
                  </label>

                  <p className="text-sm text-[#8B879D] mt-1">
                    {item.description}
                  </p>
                </div>

                {/* Toggle Switch */}
                <label className="relative inline-flex
                                  items-center cursor-pointer">

                  <input
                    id={item.name}
                    type="checkbox"
                    name={item.name}
                    checked={settings[item.name]}
                    onChange={handleChange}
                    className="sr-only peer"
                  />

                  <div className="w-11 h-6 bg-gray-200
                                  rounded-full
                                  peer-checked:bg-[#7C5CC4]
                                  peer-focus-visible:ring-2
                                  peer-focus-visible:ring-[#A78BFA]
                                  after:content-['']
                                  after:absolute after:top-0.5
                                  after:left-0.5
                                  after:bg-white
                                  after:rounded-full
                                  after:h-5 after:w-5
                                  after:transition-all
                                  peer-checked:after:translate-x-5">
                  </div>

                </label>

              </div>
            ))}

          </div>
        </div>

        {/* Academic Preferences */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">

            <SlidersHorizontal
              size={22}
              color="#7C5CC4"
            />

            <h2 className="text-lg font-semibold">
              Academic Preferences
            </h2>

          </div>

          <label
            htmlFor="attendanceThreshold"
            className="block text-sm font-medium mb-2"
          >
            Minimum Attendance Requirement (%)
          </label>

          <input
            id="attendanceThreshold"
            type="number"
            name="attendanceThreshold"
            min="0"
            max="100"
            value={settings.attendanceThreshold}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <p className="text-xs text-[#8B879D] mt-2">
            Configure your preferred minimum attendance threshold.
          </p>

        </div>

        {/* Success Message */}
        {saved && (
          <div className="flex items-center gap-3
                          bg-[#E2F5ED] text-[#168B73]
                          rounded-xl p-4">

            <CheckCircle size={20} />

            <p className="text-sm font-medium">
              Settings saved successfully!
            </p>

          </div>
        )}

        {error && (
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-end gap-3">

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2
                       bg-white border border-[#EEEAF5]
                       rounded-xl px-5 py-3 text-sm
                       text-[#77738B] cursor-pointer"
          >
            <RotateCcw size={17} />
            Reset Defaults
          </button>

          <button
            type="submit"
            className="flex items-center gap-2
                       bg-[#7C5CC4] text-white
                       rounded-xl px-5 py-3 text-sm
                       font-medium hover:bg-[#6847B2]
                       transition cursor-pointer"
          >
            <Save size={17} />
            Save Changes
          </button>

        </div>

      </form>
    </div>
  );
}

export default Settings;