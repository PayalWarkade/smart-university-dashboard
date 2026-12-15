import { useCallback, useEffect, useState } from "react";

import {
  BrainCircuit,
  Sparkles,
  ShieldCheck,
  TriangleAlert,
  Lightbulb,
  RotateCcw,
} from "lucide-react";

import api, { extractErrorMessage } from "../services/api";

function RiskPrediction() {
  const initialForm = {
    studentId: "",
    attendance: "",
    cgpa: "",
    backlogs: "",
    studyHours: "",
  };

  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [studentRisks, setStudentRisks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadStudentRisks = useCallback(async () => {
    try {
      const res = await api.get("/api/risk/students");
      setStudentRisks(res.data);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load student risk records."));
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/risk/students")
      .then((res) => {
        if (active) setStudentRisks(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            extractErrorMessage(err, "Failed to load student risk records.")
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStudentSelect = (selectedId) => {
    const record = studentRisks.find((r) => String(r.student_id) === selectedId);
    if (record) {
      setFormData((prev) => ({
        ...prev,
        studentId: selectedId,
        attendance: String(record.attendance_percentage),
        cgpa: String(record.cgpa),
        backlogs: String(record.backlogs),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        studentId: "",
      }));
    }
    setResult(null);
    setError("");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setResult(null);
    setError("");
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        attendance: Number(formData.attendance),
        cgpa: Number(formData.cgpa),
        backlogs: Number(formData.backlogs),
        study_hours:
          formData.studyHours !== "" ? Number(formData.studyHours) : null,
        student_id: formData.studentId ? Number(formData.studentId) : null,
      };

      const res = await api.post("/api/risk/predict", payload);
      setResult({
        score: res.data.risk_score,
        risk: res.data.risk_level,
        recommendations: res.data.recommendations,
        savedForStudentId: res.data.saved_for_student_id,
      });

      if (res.data.saved_for_student_id) {
        await loadStudentRisks();
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to run risk assessment."));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialForm);
    setResult(null);
    setError("");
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
      required: true,
    },
    {
      label: "Current CGPA",
      name: "cgpa",
      placeholder: "Enter current CGPA",
      min: 0,
      max: 10,
      step: 0.01,
      required: true,
    },
    {
      label: "Active Backlogs",
      name: "backlogs",
      placeholder: "Enter number of backlogs",
      min: 0,
      step: 1,
      required: true,
    },
    {
      label: "Daily Study Hours (optional)",
      name: "studyHours",
      placeholder: "Enter daily study hours",
      min: 0,
      max: 24,
      step: 0.5,
      required: false,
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
            Analyze attendance, CGPA, backlogs and study habits using our transparent rule-based scoring engine backed by SQLite.
          </p>
        </div>

      </div>

      {error && (
        <div className="bg-[#FCE7EB] text-[#C54F6C] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2
                      gap-6 items-start">

        {/* Prediction Form */}
        <div className="bg-white border border-[#EEEAF5]
                        rounded-2xl p-6">

          <h2 className="text-lg font-semibold text-[#242238]">
            Student Parameters
          </h2>

          <p className="text-sm text-[#8B879D] mt-1 mb-6">
            Select a student to pre-fill and save results, or test custom values.
          </p>

          <form
            onSubmit={handlePredict}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="studentSelect"
                className="block text-sm font-medium text-[#242238] mb-2"
              >
                Target Student (Optional — saves score to database)
              </label>
              <select
                id="studentSelect"
                value={formData.studentId}
                onChange={(e) => handleStudentSelect(e.target.value)}
                className="w-full bg-[#F8F7FC] border border-[#EEEAF5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#A78BFA]"
              >
                <option value="">Custom assessment (do not save)</option>
                {studentRisks.map((stu) => (
                  <option key={stu.student_id} value={stu.student_id}>
                    {stu.enrollment_number} — {stu.student_name} ({stu.department_code})
                  </option>
                ))}
              </select>
            </div>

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
                  required={field.required}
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
                disabled={loading}
                className="flex-1 flex items-center
                           justify-center gap-2
                           bg-[#7C5CC4] text-white
                           rounded-xl px-4 py-3
                           font-medium text-sm
                           hover:bg-[#6847B2]
                           transition cursor-pointer disabled:opacity-60"
              >
                <Sparkles size={18} />
                {loading ? "Assessing..." : "Predict Risk"}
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
                  {result.savedForStudentId
                    ? "Saved to SQLite student risk table"
                    : "Rule-based academic risk assessment"}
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
                  Rule-based score computed on backend.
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

      {/* Stored Student Risk Table */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-[#242238] mb-1">
          Stored Student Risk Assessments
        </h2>
        <p className="text-sm text-[#8B879D] mb-5">
          Automatically synchronized from attendance, marks, and backlogs.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#F8F7FC] text-[#8B879D]">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Department</th>
                <th className="p-4">Attendance</th>
                <th className="p-4">CGPA</th>
                <th className="p-4">Backlogs</th>
                <th className="p-4">Score</th>
                <th className="p-4">Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {studentRisks.map((item) => (
                <tr key={item.id} className="border-b border-[#EEEAF5]">
                  <td className="p-4">
                    <p className="font-semibold text-[#242238]">
                      {item.student_name}
                    </p>
                    <p className="text-xs text-[#8B879D]">
                      {item.enrollment_number}
                    </p>
                  </td>
                  <td className="p-4 text-[#77738B]">{item.department_code}</td>
                  <td className="p-4">{item.attendance_percentage}%</td>
                  <td className="p-4">{Number(item.cgpa).toFixed(2)}</td>
                  <td className="p-4">{item.backlogs}</td>
                  <td className="p-4 font-semibold">{item.risk_score}/100</td>
                  <td className="p-4">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor:
                          riskStyles[item.risk_level]?.background || "#E2F5ED",
                        color:
                          riskStyles[item.risk_level]?.color || "#168B73",
                      }}
                    >
                      {item.risk_level} Risk
                    </span>
                  </td>
                </tr>
              ))}
              {studentRisks.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#8B879D]">
                    No risk records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default RiskPrediction;
