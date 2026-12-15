import { useEffect, useState } from "react";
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
import api, { extractErrorMessage } from "../services/api";

function StudentRisk() {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadRisk() {
      setLoading(true);
      try {
        const res = await api.get("/api/risk/me");
        if (active) setRiskData(res.data);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load risk assessment."));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadRisk();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-8 text-sm text-[#8B879D]">
        Loading academic risk analysis...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-2xl p-5 text-sm">
        {error}
      </div>
    );
  }

  const attendance = riskData?.attendance_percentage ?? 0;
  const cgpa = riskData?.cgpa ?? 0;
  const averageMarks = riskData?.average_marks ?? 0;
  const backlogs = riskData?.backlogs ?? 0;
  const riskScore = riskData?.risk_score ?? 0;
  const riskLevel = riskData?.risk_level ?? "Low";
  const recommendations = riskData?.recommendations ?? [];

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

  const theme = riskColors[riskLevel] || riskColors.Low;

  const factors = [
    {
      title: "Attendance",
      warning: attendance < 75,
      description:
        attendance < 75
          ? "Your attendance is below the 75% requirement."
          : "Your attendance meets the 75% target.",
    },
    {
      title: "Academic Performance",
      warning: cgpa < 7 || (averageMarks > 0 && averageMarks < 50),
      description:
        cgpa < 7 || (averageMarks > 0 && averageMarks < 50)
          ? "Your academic performance needs improvement."
          : "Your current academic performance is satisfactory.",
    },
    {
      title: "Active Backlogs",
      warning: backlogs > 0,
      description:
        backlogs > 0
          ? `You have ${backlogs} active backlog(s).`
          : "No active backlogs recorded.",
    },
  ];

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

      {/* Model Notice */}
      <div className="bg-[#EDE7FA] text-[#7C5CC4] rounded-xl p-4 text-sm">
        Rule-based academic risk assessment computed from your live attendance, CGPA, and examination records.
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
          value={`${attendance}%`}
          icon={CalendarCheck}
          color="#D97706"
          bgColor="#FEF3C7"
          description="Current semester"
        />

        <StatCard
          title="Current CGPA"
          value={Number(cgpa).toFixed(2)}
          icon={GraduationCap}
          color="#16A34A"
          bgColor="#DCFCE7"
          description="Academic performance"
        />

        <StatCard
          title="Average Marks"
          value={`${averageMarks}%`}
          icon={TrendingUp}
          color="#7C5CC4"
          bgColor="#EDE7FA"
          description="Overall marks"
        />

        <StatCard
          title="Backlogs"
          value={backlogs}
          icon={BookOpen}
          color={backlogs > 0 ? "#DC2626" : "#16A34A"}
          bgColor={backlogs > 0 ? "#FEE2E2" : "#DCFCE7"}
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
