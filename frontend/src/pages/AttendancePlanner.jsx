import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Calculator,
  RotateCcw,
  Target,
  TrendingUp,
} from "lucide-react";

function AttendancePlanner() {
  const [totalClasses, setTotalClasses] = useState("100");
  const [presentClasses, setPresentClasses] = useState("70");
  const [classesPerDay, setClassesPerDay] = useState("5");
  const [futureDays, setFutureDays] = useState("20");
  const [holidays, setHolidays] = useState("2");
  const [skippedPerDay, setSkippedPerDay] = useState("0");

  const target = 75;

  const result = useMemo(() => {
    const total = Number(totalClasses);
    const present = Number(presentClasses);
    const perDay = Number(classesPerDay);
    const days = Number(futureDays);
    const holidayCount = Number(holidays);
    const skipped = Number(skippedPerDay);

    const valid =
      totalClasses !== "" &&
      presentClasses !== "" &&
      classesPerDay !== "" &&
      futureDays !== "" &&
      holidays !== "" &&
      skippedPerDay !== "" &&
      Number.isFinite(total) &&
      Number.isFinite(present) &&
      Number.isFinite(perDay) &&
      Number.isFinite(days) &&
      Number.isFinite(holidayCount) &&
      Number.isFinite(skipped) &&
      total > 0 &&
      present >= 0 &&
      present <= total &&
      perDay >= 0 &&
      days >= 0 &&
      holidayCount >= 0 &&
      holidayCount <= days &&
      skipped >= 0 &&
      skipped <= perDay;

    if (!valid) return { valid: false };

    const currentPercentage = (present / total) * 100;
    const activeDays = days - holidayCount;
    const upcomingClasses = activeDays * perDay;
    const plannedSkipped = activeDays * skipped;
    const plannedAttended = upcomingClasses - plannedSkipped;

    const projectedTotal = total + upcomingClasses;
    const projectedPresent = present + plannedAttended;
    const projectedPercentage =
      projectedTotal > 0 ? (projectedPresent / projectedTotal) * 100 : 0;

    const classesNeeded = Math.max(
      0,
      Math.ceil((target * total - 100 * present) / (100 - target))
    );

    const safeSkips = Math.max(
      0,
      Math.min(
        upcomingClasses,
        Math.floor(
          (100 * (present + upcomingClasses) -
            target * projectedTotal) /
            100
        )
      )
    );

    return {
      valid: true,
      currentPercentage,
      upcomingClasses,
      plannedSkipped,
      plannedAttended,
      projectedPercentage,
      classesNeeded,
      safeSkips,
      activeDays,
    };
  }, [
    totalClasses,
    presentClasses,
    classesPerDay,
    futureDays,
    holidays,
    skippedPerDay,
  ]);

  const resetPlanner = () => {
    setTotalClasses("100");
    setPresentClasses("70");
    setClassesPerDay("5");
    setFutureDays("20");
    setHolidays("2");
    setSkippedPerDay("0");
  };

  const percentage = result.valid ? result.currentPercentage : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#EDE7FA] rounded-2xl p-7">
        <div className="flex items-center gap-3 text-[#7C5CC4] mb-3">
          <CalendarCheck size={25} />
          <span className="text-sm font-semibold tracking-wide">
            STUDENT TOOL
          </span>
        </div>

        <h1 className="text-3xl font-bold text-[#242238]">
          Attendance Planner
        </h1>

        <p className="text-[#77738B] mt-2">
          Plan your attendance, track your 75% target and manage upcoming
          classes smartly.
        </p>
      </div>

      {/* Current Attendance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#EEEAF5] rounded-2xl p-5">
          <p className="text-sm text-[#8B879D]">Current Attendance</p>
          <h2 className="text-3xl font-bold text-[#7C5CC4] mt-2">
            {result.valid ? `${percentage.toFixed(2)}%` : "--"}
          </h2>
        </div>

        <div className="bg-white border border-[#EEEAF5] rounded-2xl p-5">
          <p className="text-sm text-[#8B879D]">Target Attendance</p>
          <h2 className="text-3xl font-bold text-[#16A34A] mt-2">75%</h2>
        </div>

        <div className="bg-white border border-[#EEEAF5] rounded-2xl p-5">
          <p className="text-sm text-[#8B879D]">Classes to Attend</p>
          <h2 className="text-3xl font-bold text-[#2563EB] mt-2">
            {result.valid ? result.classesNeeded : "--"}
          </h2>
          <p className="text-xs text-[#8B879D] mt-1">
            To reach 75% with no further absences
          </p>
        </div>
      </div>

      {/* Planner Form */}
      <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Calculator className="text-[#7C5CC4]" size={22} />
          <div>
            <h2 className="text-lg font-semibold text-[#242238]">
              Plan Your Attendance
            </h2>
            <p className="text-sm text-[#8B879D]">
              Enter your class details to calculate your attendance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InputField
            label="Total classes conducted"
            value={totalClasses}
            onChange={setTotalClasses}
            min="1"
          />

          <InputField
            label="Classes attended"
            value={presentClasses}
            onChange={setPresentClasses}
            min="0"
          />

          <InputField
            label="Classes per day"
            value={classesPerDay}
            onChange={setClassesPerDay}
            min="0"
          />

          <InputField
            label="Upcoming days"
            value={futureDays}
            onChange={setFutureDays}
            min="0"
          />

          <InputField
            label="Holidays during upcoming days"
            value={holidays}
            onChange={setHolidays}
            min="0"
          />

          <InputField
            label="Classes you plan to skip per active day"
            value={skippedPerDay}
            onChange={setSkippedPerDay}
            min="0"
          />
        </div>

        <p className="text-xs text-[#8B879D] mt-4">
          Example: If you have 5 classes per day and plan to skip 1 class
          each day, enter 1 in the last field. Holidays are excluded from
          the class count.
        </p>

        {!result.valid && (
          <p className="mt-4 text-sm text-red-600">
            Please enter valid values. Attended classes cannot exceed total
            classes, holidays cannot exceed upcoming days, and skipped
            classes cannot exceed classes per day.
          </p>
        )}

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={resetPlanner}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[#DDD6ED] text-[#625D73] hover:bg-[#F8F7FC]"
          >
            <RotateCcw size={17} />
            Reset Planner
          </button>
        </div>
      </div>

      {/* Results */}
      {result.valid && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <TrendingUp className="text-[#7C5CC4]" />
              <h2 className="text-lg font-semibold text-[#242238]">
                Attendance Prediction
              </h2>
            </div>

            <p className="text-sm text-[#8B879D]">
              Your predicted attendance after the planned days:
            </p>

            <h3 className="text-4xl font-bold text-[#7C5CC4] mt-3">
              {result.projectedPercentage.toFixed(2)}%
            </h3>

            <div className="h-3 bg-[#F0EDF7] rounded-full mt-5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  result.projectedPercentage >= target
                    ? "bg-green-500"
                    : "bg-red-400"
                }`}
                style={{
                  width: `${Math.min(result.projectedPercentage, 100)}%`,
                }}
              />
            </div>

            <p
              className={`text-sm font-medium mt-3 ${
                result.projectedPercentage >= target
                  ? "text-green-600"
                  : "text-red-500"
              }`}
            >
              {result.projectedPercentage >= target
                ? "Your plan keeps you at or above 75%."
                : "Your plan takes you below the 75% target."}
            </p>
          </div>

          <div className="bg-white border border-[#EEEAF5] rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <Target className="text-[#7C5CC4]" />
              <h2 className="text-lg font-semibold text-[#242238]">
                Your Planning Summary
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <SummaryRow
                label="Upcoming class days"
                value={result.activeDays}
              />
              <SummaryRow
                label="Upcoming scheduled classes"
                value={result.upcomingClasses}
              />
              <SummaryRow
                label="Classes planned to attend"
                value={result.plannedAttended}
              />
              <SummaryRow
                label="Classes planned to skip"
                value={result.plannedSkipped}
              />
              <SummaryRow
                label="Maximum safe skips (overall)"
                value={result.safeSkips}
                highlight
              />
            </div>
          </div>
        </div>
      )}

      {/* Explanation */}
      <div className="bg-[#F8F7FC] border border-[#EEEAF5] rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <CalendarDays size={19} className="text-[#7C5CC4]" />
          <h3 className="font-semibold text-[#242238]">
            How the planner works
          </h3>
        </div>

        <ul className="text-sm text-[#77738B] space-y-2 list-disc pl-5">
          <li>
            A holiday does not add any class to your total or absent count.
          </li>
          <li>
            A skipped scheduled class is counted as an absence.
          </li>
          <li>
            Maximum safe skips are calculated across all upcoming classes,
            assuming you attend every other class.
          </li>
          <li>
            This is a planning estimate, not an update to your official
            university attendance.
          </li>
        </ul>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, min }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[#625D73] mb-2">
        {label}
      </span>
      <input
        type="number"
        min={min}
        step="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-[#DDD6ED] px-4 py-3 outline-none focus:border-[#9274D1] focus:ring-2 focus:ring-[#EDE7FA]"
      />
    </label>
  );
}

function SummaryRow({ label, value, highlight = false }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#F0EDF7] pb-3">
      <span className="text-[#77738B]">{label}</span>
      <span
        className={`font-semibold ${
          highlight ? "text-[#7C5CC4]" : "text-[#242238]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default AttendancePlanner;