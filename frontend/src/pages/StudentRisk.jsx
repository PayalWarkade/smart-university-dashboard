import {
  BrainCircuit,
  CalendarCheck,
  GraduationCap,
  TrendingUp,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";

function StudentRisk() {

  // Temporary sample student data

  const student = {
    attendance: 68,
    cgpa: 8.2,
    averageMarks: 79.6,
    backlogs: 0,
    totalLectures: 100,
    attendedLectures: 68,
  };

  // Temporary rule-based risk assessment
  // Will be replaced by the ML model

  let riskScore = 0;

  if (student.attendance < 60) {
    riskScore += 60;
  } else if (student.attendance < 75) {
    riskScore += 45;
  }

  if (student.cgpa < 6) {
    riskScore += 20;
  } else if (student.cgpa < 7) {
    riskScore += 10;
  }

  if (student.averageMarks < 50) {
    riskScore += 10;
  }

  if (student.backlogs > 0) {
    riskScore += 10;
  }

  riskScore = Math.min(riskScore, 100);

  const riskLevel =
    riskScore >= 60
      ? "High"
      : riskScore >= 30
      ? "Medium"
      : "Low";

  const riskColors = {
    Low: {
      color: "#16A34A",
      background: "#DCFCE7",
    },
    Medium: {
      color: "#D97706",
      background: "#FEF3C7",
    },
    High: {
      color: "#DC2626",
      background: "#FEE2E2",
    },
  };

  const theme = riskColors[riskLevel];

  // Attendance improvement calculation

  const requiredLectures = Math.max(
    0,
    Math.ceil(
      (75 * student.totalLectures -
        100 * student.attendedLectures) / 25
    )
  );

  // Risk factors

  const factors = [
    {
      title: "Attendance",
      warning: student.attendance < 75,
      description:
        student.attendance < 75
          ? "Your attendance is below the selected 75% target."
          : "Your attendance meets the selected target.",
    },
    {
      title: "Academic Performance",
      warning:
        student.cgpa < 7 ||
        student.averageMarks < 50,
      description:
        student.cgpa < 7 ||
        student.averageMarks < 50
          ? "Your academic performance needs improvement."
          : "Your current academic performance is satisfactory.",
    },
    {
      title: "Active Backlogs",
      warning: student.backlogs > 0,
      description:
        student.backlogs > 0
          ? `You have ${student.backlogs} active backlogs.`
          : "No active backlogs in the sample records.",
    },
  ];

  // Generate recommendations

  const recommendations = [];

  if (student.attendance < 75) {
    recommendations.push(
      `Attend the next ${requiredLectures} consecutive lectures to reach 75% attendance.`
    );
  }

  if (student.cgpa < 7) {
    recommendations.push(
      "Focus on improving your CGPA through regular revision and practice."
    );
  } else {
    recommendations.push(
      "Maintain consistent academic performance."
    );
  }

  if (student.backlogs > 0) {
    recommendations.push(
      "Prioritize clearing your active backlogs."
    );
  }

  recommendations.push(
    "Revise difficult subjects regularly."
  );

  recommendations.push(
    "Consult your faculty mentor for academic guidance."
  );

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          My Risk Analysis
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Understand your academic risk and improve your performance.
        </p>
      </div>

      {/* Prototype Notice */}

      <div className="bg-[#EDE7FA] text-[#7C5CC4] rounded-xl p-4 text-sm">
        Prototype assessment using sample data and
        rule-based scoring. ML integration is pending.
      </div>

      {/* Risk Assessment */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <BrainCircuit
            size={24}
            className="text-[#7C5CC4]"
          />

          <h2 className="text-lg font-semibold">
            Academic Risk Assessment
          </h2>

        </div>

        <div className="flex flex-col md:flex-row items-center gap-8">

          {/* Circular Risk Score */}

          <div
            className="w-44 h-44 shrink-0 rounded-full flex items-center justify-center"
            style={{
              background: `conic-gradient(
                ${theme.color} ${riskScore}%,
                ${theme.background} ${riskScore}%
              )`,
            }}
          >

            <div className="w-36 h-36 rounded-full bg-white flex flex-col items-center justify-center">

              <h2 className="text-4xl font-bold text-[#242238]">
                {riskScore}
              </h2>

              <p className="text-sm text-[#8B879D]">
                out of 100
              </p>

            </div>

          </div>

          {/* Risk Description */}

          <div>

            <span
              className="inline-block px-4 py-2 rounded-full text-sm font-semibold"
              style={{
                color: theme.color,
                backgroundColor: theme.background,
              }}
            >
              {riskLevel} Risk
            </span>

            <h3 className="text-xl font-semibold text-[#242238] mt-4">

              {riskLevel === "Low"
                ? "You are on the right track!"
                : riskLevel === "Medium"
                ? "Your performance needs some attention."
                : "Academic support is recommended."}

            </h3>

            <p className="text-sm text-[#8B879D] mt-3 leading-relaxed">
              Review your academic indicators and follow
              the recommendations below to improve your
              performance.
            </p>

          </div>

        </div>

      </div>

      {/* Academic Indicators */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Attendance"
          value={`${student.attendance}%`}
          icon={CalendarCheck}
          color="#D97706"
          bgColor="#FEF3C7"
          description="Current semester"
        />

        <StatCard
          title="Current CGPA"
          value={student.cgpa.toFixed(2)}
          icon={GraduationCap}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Academic performance"
        />

        <StatCard
          title="Average Marks"
          value={`${student.averageMarks}%`}
          icon={TrendingUp}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Overall marks"
        />

        <StatCard
          title="Backlogs"
          value={student.backlogs}
          icon={BookOpen}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Active backlogs"
        />

      </div>

      {/* Risk Factors */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <h2 className="text-lg font-semibold mb-6">
          Risk Factors
        </h2>

        <div className="space-y-4">

          {factors.map((factor) => (

            <div
              key={factor.title}
              className="flex items-center gap-4 bg-[#F8F7FC] rounded-xl p-4"
            >

              <div
                className={`p-3 rounded-xl ${
                  factor.warning
                    ? "bg-yellow-100"
                    : "bg-green-100"
                }`}
              >

                {factor.warning ? (
                  <AlertTriangle
                    className="text-yellow-600"
                    size={22}
                  />
                ) : (
                  <CheckCircle
                    className="text-green-600"
                    size={22}
                  />
                )}

              </div>

              <div>

                <h3 className="font-semibold text-[#242238]">
                  {factor.title}
                </h3>

                <p className="text-sm text-[#8B879D] mt-1">
                  {factor.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

      {/* Recommendations */}

      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Lightbulb className="text-[#7C5CC4]" />

          <h2 className="text-lg font-semibold">
            Personalized Recommendations
          </h2>

        </div>

        <div className="space-y-3">

          {recommendations.map((recommendation, index) => (

            <div
              key={index}
              className="flex items-center gap-4 bg-[#F8F7FC] rounded-xl p-4"
            >

              <div className="w-8 h-8 shrink-0 rounded-full bg-[#EDE7FA] text-[#7C5CC4] flex items-center justify-center font-semibold">
                {index + 1}
              </div>

              <p className="text-sm text-[#625D73]">
                {recommendation}
              </p>

            </div>

          ))}

        </div>

        <Link
          to="/student/attendance"
          className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[#7C5CC4] hover:underline"
        >
          View My Attendance
          <ArrowRight size={18} />
        </Link>

      </div>

    </div>
  );
}

export default StudentRisk;