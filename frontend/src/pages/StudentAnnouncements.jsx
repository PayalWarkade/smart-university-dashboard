import { useEffect, useState } from "react";

import {
  Megaphone,
  AlertCircle,
  BookOpen,
  CalendarDays,
  Search,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api, { extractErrorMessage } from "../services/api";

function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let active = true;
    async function loadAnnouncements() {
      setLoading(true);
      try {
        const res = await api.get("/api/announcements");
        if (active) setAnnouncements(res.data);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load announcements."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAnnouncements();
    return () => {
      active = false;
    };
  }, []);

  const categories = [
    "All",
    "Academic",
    "Examination",
    "Placement",
    "Event",
    "General",
  ];

  const filteredAnnouncements = announcements.filter((announcement) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      announcement.title.toLowerCase().includes(query) ||
      announcement.description.toLowerCase().includes(query);

    const matchesCategory =
      category === "All" || announcement.category === category;

    return matchesSearch && matchesCategory;
  });

  const importantCount = announcements.filter(
    (announcement) =>
      announcement.priority === "Important" || announcement.priority === "High"
  ).length;

  const academicCount = announcements.filter(
    (announcement) => announcement.category === "Academic"
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Announcements
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Stay updated with the latest university notices.
        </p>
      </div>

      {error && (
        <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <StatCard
          title="Total Notices"
          value={announcements.length}
          icon={Megaphone}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Available announcements"
        />

        <StatCard
          title="Important"
          value={importantCount}
          icon={AlertCircle}
          color="#DC2626"
          bgColor="#FEE2E2"
          description="High priority notices"
        />

        <StatCard
          title="Academic"
          value={academicCount}
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Academic updates"
        />

      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-5 space-y-4">

        <div className="flex items-center gap-3 bg-[#F8F7FC] rounded-xl px-4 py-3">

          <Search
            size={20}
            className="text-[#8B879D]"
          />

          <input
            type="text"
            aria-label="Search announcements"
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />

        </div>

        <div className="flex flex-wrap gap-2">

          {categories.map((item) => (

            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`px-4 py-2 rounded-xl text-sm cursor-pointer transition-all ${
                category === item
                  ? "bg-[#7C5CC4] text-white"
                  : "bg-[#F8F7FC] text-[#625D73] hover:bg-[#EDE7FA]"
              }`}
            >
              {item}
            </button>

          ))}

        </div>

      </div>

      {/* Results Count */}
      <p className="text-sm text-[#8B879D]">
        {loading
          ? "Loading announcements..."
          : `Showing ${filteredAnnouncements.length} announcements`}
      </p>

      {/* Announcement Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {filteredAnnouncements.map((announcement) => (

          <div
            key={announcement.id}
            className="bg-white border border-[#EEEAF5] rounded-2xl p-6 hover:shadow-md transition-all"
          >

            <div className="flex items-center justify-between mb-4">

              <div className="p-3 rounded-xl bg-[#EDE7FA]">

                <Megaphone
                  size={22}
                  className="text-[#7C5CC4]"
                />

              </div>

              {(announcement.priority === "Important" ||
                announcement.priority === "High") && (

                <span className="px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-semibold">
                  Important
                </span>

              )}

            </div>

            <span className="text-xs font-medium text-[#7C5CC4]">
              {announcement.category}
            </span>

            <h2 className="text-lg font-semibold text-[#242238] mt-2">
              {announcement.title}
            </h2>

            <p className="text-sm text-[#8B879D] leading-relaxed mt-3">
              {announcement.description}
            </p>

            <div className="flex items-center gap-2 mt-6 pt-4 border-t border-[#EEEAF5]">

              <CalendarDays
                size={16}
                className="text-[#8B879D]"
              />

              <span className="text-xs text-[#8B879D]">

                {new Date(announcement.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}

              </span>

            </div>

          </div>

        ))}

      </div>

      {/* Empty State */}
      {!loading && filteredAnnouncements.length === 0 && (

        <div className="bg-white border border-[#EEEAF5] rounded-2xl p-12 text-center">

          <Megaphone
            size={40}
            className="mx-auto text-[#A78BFA]"
          />

          <h3 className="font-semibold text-[#242238] mt-4">
            No announcements found
          </h3>

          <p className="text-sm text-[#8B879D] mt-2">
            Try a different search or category.
          </p>

          <button
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
            className="mt-4 text-[#7C5CC4] font-medium text-sm cursor-pointer"
          >
            Clear filters
          </button>

        </div>

      )}

    </div>
  );
}

export default StudentAnnouncements;
