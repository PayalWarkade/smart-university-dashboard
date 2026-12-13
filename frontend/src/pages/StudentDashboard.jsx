import {
  GraduationCap,
  CalendarCheck,
  BookOpen,
  TrendingUp,
  Bell,
  ShieldCheck,
} from "lucide-react";

import StatCard from "../components/StatCard";

function StudentDashboard() {
  return (
    <div className="space-y-6">

      {/* Welcome Section */}
      <div className="bg-[#EDE7FA] rounded-2xl p-7">
        <p className="text-[#7C5CC4] text-sm font-medium">
          STUDENT PORTAL
        </p>

        <h1 className="text-3xl font-bold text-[#242238] mt-2">
          Welcome, Student!
        </h1>

        <p className="text-[#8B879D] mt-2">
          Track your attendance, academic performance
          and university updates.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="My Attendance"
          value="85%"
          icon={CalendarCheck}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Current semester"
        />

        <StatCard
          title="Current CGPA"
          value="8.2"
          icon={GraduationCap}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Academic performance"
        />

        <StatCard
          title="Enrolled Subjects"
          value="6"
          icon={BookOpen}
          color="#2563EB"
          bgColor="#DBEAFE"
          description="Current semester"
        />

        <StatCard
          title="Academic Risk"
          value="Low"
          icon={ShieldCheck}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Sample risk status"
        />

      </div>

      {/* Academic Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="text-[#7C5CC4]" />

            <h2 className="text-lg font-semibold">
              Subject-wise Attendance
            </h2>
          </div>

          {[
            { name: "Machine Learning", attendance: 88 },
            { name: "Database Management", attendance: 92 },
            { name: "Operating Systems", attendance: 76 },
            { name: "Computer Networks", attendance: 84 },
            { name: "Data Structures", attendance: 90 },
            { name: "Theory of Computation", attendance: 80 },
          ].map((subject) => (

            <div key={subject.name} className="mb-5">

              <div className="flex justify-between text-sm mb-2">
                <span>{subject.name}</span>
                <span className="font-semibold">
                  {subject.attendance}%
                </span>
              </div>

              <div className="h-2 bg-[#F0EDF7] rounded-full">

                <div
                  className="h-2 bg-[#9274D1] rounded-full"
                  style={{
                    width: `${subject.attendance}%`,
                  }}
                />

              </div>
            </div>
          ))}

        </div>

        {/* Announcements */}
        <div className="bg-white rounded-2xl border border-[#EEEAF5] p-6">

          <div className="flex items-center gap-3 mb-6">
            <Bell className="text-[#7C5CC4]" />

            <h2 className="text-lg font-semibold">
              Recent Announcements
            </h2>
          </div>

          {[
            {
              title: "Mid Semester Examination",
              description: "Check the examination schedule.",
            },
            {
              title: "Assignment Submission",
              description: "Submit assignments before the deadline.",
            },
            {
              title: "University Workshop",
              description: "Registration is now open.",
            },
          ].map((notice) => (

            <div
              key={notice.title}
              className="bg-[#F8F7FC] rounded-xl p-4 mb-4"
            >
              <h3 className="font-semibold text-[#242238]">
                {notice.title}
              </h3>

              <p className="text-sm text-[#8B879D] mt-1">
                {notice.description}
              </p>
            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default StudentDashboard;