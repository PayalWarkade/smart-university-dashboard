import { useState } from "react";

import {
  Megaphone,
  AlertCircle,
  BookOpen,
  CalendarDays,
  Search,
} from "lucide-react";

import StatCard from "../components/StatCard";

const sampleAnnouncements = [
  {
    id: 1,
    title: "Mid-Semester Examination Schedule",
    description:
      "Students are advised to check the examination timetable and prepare accordingly.",
    category: "Examination",
    priority: "High",
    date: "2026-12-12",
  },
  {
    id: 2,
    title: "Attendance Requirement",
    description:
      "Students should regularly monitor their attendance through the student portal.",
    category: "Academic",
    priority: "High",
    date: "2026-12-11",
  },
  {
    id: 3,
    title: "Minor Project Submission",
    description:
      "Complete your project documentation and prepare for the final demonstration.",
    category: "Academic",
    priority: "Normal",
    date: "2026-12-10",
  },
  {
    id: 4,
    title: "Technical Workshop",
    description:
      "Students are invited to participate in the upcoming technical workshop.",
    category: "Event",
    priority: "Normal",
    date: "2026-12-09",
  },
];

function StudentAnnouncements() {

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    "Academic",
    "Examination",
    "Event",
    "General",
  ];

  // Filter announcements

  const filteredAnnouncements = sampleAnnouncements.filter(
    (announcement) => {

      const query = search.toLowerCase().trim();

      const matchesSearch =
        announcement.title.toLowerCase().includes(query) ||
        announcement.description.toLowerCase().includes(query);

      const matchesCategory =
        category === "All" ||
        announcement.category === category;

      return matchesSearch && matchesCategory;
    }
  );

  const importantCount = sampleAnnouncements.filter(
    (announcement) => announcement.priority === "High"
  ).length;

  const academicCount = sampleAnnouncements.filter(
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

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <StatCard
          title="Total Notices"
          value={sampleAnnouncements.length}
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
        Showing {filteredAnnouncements.length} announcements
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

              {announcement.priority === "High" && (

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

                {new Date(
                  announcement.date + "T00:00:00"
                ).toLocaleDateString("en-IN", {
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

      {filteredAnnouncements.length === 0 && (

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