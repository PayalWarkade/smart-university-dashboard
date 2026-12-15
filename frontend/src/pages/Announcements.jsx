import { useCallback, useEffect, useState } from "react";

import {
  Megaphone,
  Plus,
  Trash2,
  CalendarDays,
  BellRing,
  X,
  ClipboardList,
  BriefcaseBusiness,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api, { extractErrorMessage } from "../services/api";

const initialForm = {
  title: "",
  description: "",
  category: "General",
  priority: "Normal",
  target_role: "all",
};

const categories = [
  "General",
  "Examination",
  "Placement",
  "Event",
  "Academic",
];

const categoryStyles = {
  General: "bg-[#EDE7FA] text-[#7C5CC4]",
  Examination: "bg-[#FCE7EB] text-[#C54F6C]",
  Placement: "bg-[#E7EEFC] text-[#5478C8]",
  Event: "bg-[#E2F5ED] text-[#168B73]",
  Academic: "bg-[#FFF1DB] text-[#B7791F]",
};

const categoryIcons = {
  General: Megaphone,
  Examination: ClipboardList,
  Placement: BriefcaseBusiness,
  Event: CalendarDays,
  Academic: ClipboardList,
};

function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("All");
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    try {
      const res = await api.get("/api/announcements");
      setAnnouncements(res.data);
      setError("");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load announcements."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/announcements")
      .then((res) => {
        if (active) setAnnouncements(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load announcements."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await api.post("/api/announcements", {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        target_role: formData.target_role,
      });
      setFormData(initialForm);
      setCategory("All");
      setShowForm(false);
      await loadAnnouncements();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to publish announcement."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );
    if (!confirmed) return;

    try {
      await api.delete(`/api/announcements/${id}`);
      await loadAnnouncements();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to delete announcement."));
    }
  };

  const filteredAnnouncements = announcements.filter(
    (item) => category === "All" || item.category === category
  );

  const importantCount = announcements.filter(
    (item) => item.priority === "Important" || item.priority === "High"
  ).length;

  const eventCount = announcements.filter(
    (item) => item.category === "Event"
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center
                      justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-[#242238]">
            Announcements
          </h1>

          <p className="text-sm text-[#8B879D] mt-2">
            Manage university notices and updates.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2
                     bg-[#7C5CC4] text-white
                     px-5 py-3 rounded-xl text-sm
                     font-medium hover:bg-[#6847B2]
                     transition cursor-pointer"
        >
          <Plus size={18} />
          New Announcement
        </button>

      </div>

      {error && (
        <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <StatCard
          title="Total Announcements"
          value={announcements.length}
          icon={Megaphone}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="All university notices"
        />

        <StatCard
          title="Important Notices"
          value={importantCount}
          icon={BellRing}
          color="#C54F6C"
          bgColor="#FCE7EB"
          description="High priority announcements"
        />

        <StatCard
          title="Event Notices"
          value={eventCount}
          icon={CalendarDays}
          color="#168B73"
          bgColor="#E2F5ED"
          description="University event announcements"
        />

      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-3">

        {["All", ...categories].map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className={`px-4 py-2.5 rounded-xl
                        text-sm font-medium
                        transition cursor-pointer ${
              category === item
                ? "bg-[#7C5CC4] text-white"
                : "bg-white border border-[#EEEAF5] text-[#77738B] hover:bg-[#EDE7FA]"
            }`}
          >
            {item}
          </button>
        ))}

      </div>

      {/* Announcement Cards */}
      <div className="space-y-4">

        {loading && (
          <div className="bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
            Loading announcements...
          </div>
        )}

        {!loading && filteredAnnouncements.map((item) => {
          const Icon = categoryIcons[item.category] || Megaphone;

          return (
            <div
              key={item.id}
              className="bg-white border border-[#EEEAF5]
                         rounded-2xl p-6 hover:shadow-sm
                         transition"
            >

              <div className="flex items-start gap-4">

                <div className={`w-12 h-12 rounded-xl
                                 flex items-center
                                 justify-center shrink-0
                                 ${categoryStyles[item.category] || categoryStyles.General}`}>
                  <Icon size={22} />
                </div>

                <div className="flex-1 min-w-0">

                  <div className="flex flex-wrap
                                  items-center gap-3">

                    <h2 className="font-semibold
                                   text-[#242238]">
                      {item.title}
                    </h2>

                    {(item.priority === "Important" || item.priority === "High") && (
                      <span className="bg-[#FCE7EB]
                                       text-[#C54F6C]
                                       px-3 py-1 rounded-full
                                       text-xs font-medium">
                        Important
                      </span>
                    )}

                    <span className="bg-[#F8F7FC] text-[#77738B] px-3 py-1 rounded-full text-xs">
                      Target: {item.target_role}
                    </span>

                  </div>

                  <p className="text-xs text-[#8B879D] mt-2">
                    {new Date(item.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>

                </div>

                <button
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete announcement"
                  className="text-[#8B879D]
                             hover:text-[#C54F6C]
                             hover:bg-[#FCE7EB]
                             p-2 rounded-lg
                             transition cursor-pointer"
                >
                  <Trash2 size={18} />
                </button>

              </div>

              <p className="text-sm text-[#77738B]
                            leading-relaxed mt-5">
                {item.description}
              </p>

              <div className="mt-4">

                <span className={`px-3 py-1.5
                                  rounded-full text-xs
                                  font-medium
                                  ${categoryStyles[item.category] || categoryStyles.General}`}>
                  {item.category}
                </span>

              </div>

            </div>
          );
        })}

        {/* Empty State */}
        {!loading && filteredAnnouncements.length === 0 && (
          <div className="bg-white border border-[#EEEAF5]
                          rounded-2xl p-12 text-center">

            <Megaphone
              size={36}
              className="mx-auto text-[#A78BFA] mb-4"
            />

            <h3 className="font-semibold text-[#242238]">
              No Announcements
            </h3>

            <p className="text-sm text-[#8B879D] mt-2">
              No announcements found in this category.
            </p>

          </div>
        )}

      </div>

      {/* Create Announcement Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50
                        bg-black/30 backdrop-blur-sm
                        flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-title"
            className="bg-white rounded-2xl p-6
                       w-full max-w-lg shadow-xl
                       max-h-[90vh] overflow-y-auto"
          >

            <div className="flex items-center
                            justify-between mb-6">

              <h2
                id="announcement-title"
                className="text-xl font-semibold text-[#242238]"
              >
                New Announcement
              </h2>

              <button
                onClick={() => setShowForm(false)}
                aria-label="Close form"
                className="text-[#8B879D]
                           hover:text-[#242238]
                           cursor-pointer"
              >
                <X size={22} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Title */}
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium mb-2"
                >
                  Announcement Title
                </label>

                <input
                  id="title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter announcement title"
                  required
                  maxLength={150}
                  className="w-full bg-[#F8F7FC]
                             border border-[#EEEAF5]
                             rounded-xl px-4 py-3
                             text-sm outline-none
                             focus:border-[#A78BFA]"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium mb-2"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Write your announcement..."
                  rows={4}
                  required
                  maxLength={2000}
                  className="w-full bg-[#F8F7FC]
                             border border-[#EEEAF5]
                             rounded-xl px-4 py-3
                             text-sm outline-none
                             focus:border-[#A78BFA]
                             resize-none"
                />
              </div>

              {/* Category, Priority and Target Role */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <div>
                  <label
                    htmlFor="category"
                    className="block text-sm font-medium mb-2"
                  >
                    Category
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full bg-[#F8F7FC]
                               border border-[#EEEAF5]
                               rounded-xl px-3 py-3
                               text-sm outline-none"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                </div>

                <div>
                  <label
                    htmlFor="priority"
                    className="block text-sm font-medium mb-2"
                  >
                    Priority
                  </label>

                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full bg-[#F8F7FC]
                               border border-[#EEEAF5]
                               rounded-xl px-3 py-3
                               text-sm outline-none"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Important">
                      Important
                    </option>
                  </select>

                </div>

                <div>
                  <label
                    htmlFor="target_role"
                    className="block text-sm font-medium mb-2"
                  >
                    Audience
                  </label>

                  <select
                    id="target_role"
                    name="target_role"
                    value={formData.target_role}
                    onChange={handleChange}
                    className="w-full bg-[#F8F7FC]
                               border border-[#EEEAF5]
                               rounded-xl px-3 py-3
                               text-sm outline-none"
                  >
                    <option value="all">All Users</option>
                    <option value="student">Students</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                  </select>

                </div>

              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-3 rounded-xl
                             bg-[#F8F7FC] text-[#77738B]
                             text-sm cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-3 rounded-xl
                             bg-[#7C5CC4] text-white
                             text-sm font-medium
                             hover:bg-[#6847B2]
                             cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Publishing..." : "Publish Announcement"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Announcements;
