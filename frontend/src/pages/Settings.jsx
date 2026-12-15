import { useEffect, useState } from "react";

import {
  User,
  Bell,
  SlidersHorizontal,
  Save,
  RotateCcw,
  CheckCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api, { extractErrorMessage } from "../services/api";

const defaultSettings = {
  full_name: "Administrator",
  email: "admin@unismart.edu",
  university_name: "Smart University",
  attendance_threshold: 75,
  attendance_alerts: true,
  risk_alerts: true,
  email_notifications: false,
};

function Settings() {
  const { refreshUser } = useAuth();
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      setLoading(true);
      try {
        const res = await api.get("/api/settings");
        if (active) {
          setSettings(res.data);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Unable to load settings."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const res = await api.put("/api/settings", {
        full_name: settings.full_name,
        email: settings.email,
        university_name: settings.university_name,
        attendance_threshold: Number(settings.attendance_threshold),
        attendance_alerts: settings.attendance_alerts,
        risk_alerts: settings.risk_alerts,
        email_notifications: settings.email_notifications,
      });
      setSettings(res.data);
      setSaved(true);
      await refreshUser();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to save settings."));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings((prev) => ({
      ...prev,
      university_name: defaultSettings.university_name,
      attendance_threshold: defaultSettings.attendance_threshold,
      attendance_alerts: defaultSettings.attendance_alerts,
      risk_alerts: defaultSettings.risk_alerts,
      email_notifications: defaultSettings.email_notifications,
    }));
    setSaved(false);
    setError("");
  };

  const inputClass =
    "w-full bg-[#F8F7FC] border border-[#EEEAF5] " +
    "rounded-xl px-4 py-3 text-sm outline-none " +
    "focus:border-[#A78BFA] transition";

  const notifications = [
    {
      name: "attendance_alerts",
      title: "Attendance Alerts",
      description: "Notify when student attendance is low.",
    },
    {
      name: "risk_alerts",
      title: "Academic Risk Alerts",
      description: "Notify when students require academic support.",
    },
    {
      name: "email_notifications",
      title: "Email Notifications",
      description: "Receive university updates via email.",
    },
  ];

  if (loading) {
    return (
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
        Loading settings...
      </div>
    );
  }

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

              {(settings.full_name || "AD")
                .trim()
                .split(/\s+/)
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}

            </div>

            <div>
              <h3 className="font-semibold text-[#242238]">
                {settings.full_name}
              </h3>

              <p className="text-sm text-[#8B879D]">
                University Administrator
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label
                htmlFor="full_name"
                className="block text-sm font-medium mb-2"
              >
                Full Name
              </label>

              <input
                id="full_name"
                name="full_name"
                value={settings.full_name}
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
                htmlFor="university_name"
                className="block text-sm font-medium mb-2"
              >
                University Name
              </label>

              <input
                id="university_name"
                name="university_name"
                value={settings.university_name}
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
                    checked={Boolean(settings[item.name])}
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
            htmlFor="attendance_threshold"
            className="block text-sm font-medium mb-2"
          >
            Minimum Attendance Requirement (%)
          </label>

          <input
            id="attendance_threshold"
            type="number"
            name="attendance_threshold"
            min="0"
            max="100"
            value={settings.attendance_threshold}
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
            disabled={saving}
            className="flex items-center gap-2
                       bg-[#7C5CC4] text-white
                       rounded-xl px-5 py-3 text-sm
                       font-medium hover:bg-[#6847B2]
                       transition cursor-pointer disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default Settings;
