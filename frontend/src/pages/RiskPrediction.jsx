import { useState } from "react";

import {
  BrainCircuit,
  Sparkles,
  ShieldCheck,
  TriangleAlert,
  Lightbulb,
  RotateCcw,
} from "lucide-react";

function RiskPrediction() {
  const initialForm = {
    attendance: "",
    cgpa: "",
    backlogs: "",
    studyHours: "",
  };

  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState(null);

  // Update input values
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setResult(null);
  };

  // Temporary rule-based prediction
  const handlePredict = (e) => {
    e.preventDefault();

    const attendance = Number(formData.attendance);
    const cgpa = Number(formData.cgpa);
    const backlogs = Number(formData.backlogs);
    const studyHours = Number(formData.studyHours);

    let score = 0;
    const recommendations = [];

    // Attendance analysis
    if (attendance < 75) {
      score += 30;

      recommendations.push(
        "Improve classroom attendance and attend lectures regularly."
      );
    }

    // CGPA analysis
    if (cgpa < 6) {
      score += 35;

      recommendations.push(
        "Seek academic guidance and focus on weak subjects."
      );
    } else if (cgpa < 8) {
      score += 15;

      recommendations.push(
        "Revise subjects regularly to improve academic performance."
      );
    }

    // Backlog analysis
    if (backlogs > 0) {
      score += 25;

      recommendations.push(
        "Create a study plan to clear active backlogs."
      );
    }

    // Study hours analysis
    if (studyHours < 2) {
      score += 10;

      recommendations.push(
        "Establish a consistent daily study routine."
      );
    }

    // Classify academic risk
    let risk = "Low";

    if (score >= 60) {
      risk = "High";
    } else if (score >= 30) {
      risk = "Medium";
    }

    if (recommendations.length === 0) {
      recommendations.push(
        "Maintain consistent academic performance."
      );
    }

    setResult({
      score,
      risk,
      recommendations,
    });
  };

  // Reset prediction form
  const handleReset = () => {
    setFormData(initialForm);
    setResult(null);
  };

  const riskStyles = {
    Low: {
      color: "#168B73",
      background: "#E2F5ED",
    },
    Medium: {
      color: "#B7791F",
      background: "#FFF1DB",
    },
    High: {
      color: "#C54F6C",
      background: "#FCE7EB",
    },
  };

  const fields = [
    {
      label: "Attendance (%)",
      name: "attendance",
      placeholder: "Enter attendance percentage",
      min: 0,
      max: 100,
      step: 0.1,
    },
    {
      label: "Current CGPA",
      name: "cgpa",
      placeholder: "Enter current CGPA",
      min: 0,
      max: 10,
      step: 0.01,
    },
    {
      label: "Active Backlogs",
      name: "backlogs",
      placeholder: "Enter number of backlogs",
      min: 0,
      step: 1,
    },
    {
      label: "Daily Study Hours",
      name: "studyHours",
      placeholder: "Enter daily study hours",
      min: 0,
      max: 24,
      step: 0.5,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#242238]">
          Student Risk Prediction
        </h1>

        <p className="text-sm text-[#8B879D] mt-2">
          Identify students who may require academic support.
        </p>
      </div>

      {/* Model Information */}
      <div className="flex items-center gap-4
                      bg-[#EDE7FA] rounded-2xl p-5">

        <BrainCircuit
          size={30}
          className="text-[#7C5CC4] shrink-0"
        />

        <div>
          <h2 className="font-semibold text-[#7C5CC4]">
            Academic Risk Assessment
          </h2>

          <p className="text-sm text-[#77738B] mt-1">
            Analyze attendance, CGPA, backlogs and study habits.
            Currently using a rule-based prototype.
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2
                      gap-6 items-start">

        {/* Prediction Form */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <h2 className="text-lg font-semibold text-[#242238]">
            Student Parameters
          </h2>

          <p className="text-sm text-[#8B879D] mt-1 mb-6">
            Enter student information to assess academic risk.
          </p>

          <form
            onSubmit={handlePredict}
            className="space-y-5"
          >

            {fields.map((field) => (
              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium
                             text-[#242238] mb-2"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  type="number"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  required
                  className="w-full bg-[#F8F7FC]
                             border border-[#EEEAF5]
                             rounded-xl px-4 py-3
                             text-sm outline-none
                             focus:border-[#A78BFA]
                             transition"
                />

              </div>
            ))}

            {/* Buttons */}
            <div className="flex gap-3 pt-2">

              <button
                type="submit"
                className="flex-1 flex items-center
                           justify-center gap-2
                           bg-[#7C5CC4] text-white
                           rounded-xl px-4 py-3
                           font-medium text-sm
                           hover:bg-[#6847B2]
                           transition cursor-pointer"
              >
                <Sparkles size={18} />
                Predict Risk
              </button>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset prediction form"
                className="bg-[#F8F7FC]
                           border border-[#EEEAF5]
                           rounded-xl px-4
                           text-[#7C5CC4]
                           hover:bg-[#EDE7FA]
                           cursor-pointer"
              >
                <RotateCcw size={18} />
              </button>

            </div>

          </form>
        </div>

        {/* Prediction Result */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <h2 className="text-lg font-semibold text-[#242238]">
            Prediction Result
          </h2>

          <p className="text-sm text-[#8B879D] mt-1">
            Academic risk assessment and recommendations.
          </p>

          {!result ? (

            /* Empty State */
            <div className="min-h-[350px] flex flex-col
                            items-center justify-center
                            text-center">

              <div className="w-20 h-20 rounded-full
                              bg-[#EDE7FA] flex items-center
                              justify-center mb-5">

                <BrainCircuit
                  size={36}
                  color="#7C5CC4"
                />

              </div>

              <h3 className="font-semibold text-[#242238]">
                Ready to Analyze
              </h3>

              <p className="text-sm text-[#8B879D]
                            mt-2 max-w-xs">

                Enter student details and click Predict Risk
                to view the assessment.

              </p>

            </div>

          ) : (

            <div className="mt-6 space-y-6">

              {/* Risk Classification */}
              <div
                className="rounded-2xl p-6 text-center"
                style={{
                  backgroundColor:
                    riskStyles[result.risk].background,
                  color: riskStyles[result.risk].color,
                }}
              >

                <div className="flex justify-center mb-3">

                  {result.risk === "Low" ? (
                    <ShieldCheck size={36} />
                  ) : (
                    <TriangleAlert size={36} />
                  )}

                </div>

                <h3 className="text-2xl font-bold">
                  {result.risk} Risk
                </h3>

                <p className="text-sm mt-2">
                  Estimated academic risk category
                </p>

              </div>

              {/* Risk Score */}
              <div>

                <div className="flex justify-between
                                items-center mb-3">

                  <span className="text-sm font-medium">
                    Risk Score
                  </span>

                  <span
                    className="text-xl font-bold"
                    style={{
                      color: riskStyles[result.risk].color,
                    }}
                  >
                    {result.score}/100
                  </span>

                </div>

                <div className="w-full h-3 bg-[#EEEAF5]
                                rounded-full overflow-hidden">

                  <div
                    className="h-full rounded-full
                               transition-all duration-500"
                    style={{
                      width: `${result.score}%`,
                      backgroundColor:
                        riskStyles[result.risk].color,
                    }}
                  />

                </div>

                <p className="text-xs text-[#8B879D] mt-2">
                  Rule-based score, not a probability.
                </p>

              </div>

              {/* Recommendations */}
              <div>

                <div className="flex items-center gap-2 mb-4">

                  <Lightbulb
                    size={20}
                    color="#7C5CC4"
                  />

                  <h3 className="font-semibold text-[#242238]">
                    Recommendations
                  </h3>

                </div>

                <div className="space-y-3">

                  {result.recommendations.map(
                    (recommendation, index) => (
                      <div
                        key={index}
                        className="bg-[#F8F7FC]
                                   rounded-xl p-4
                                   text-sm text-[#77738B]"
                      >
                        {recommendation}
                      </div>
                    )
                  )}

                </div>

              </div>

            </div>

          )}

        </div>

      </div>
    </div>
  );
}

export default RiskPrediction;