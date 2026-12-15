import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { Activity, CalendarDays } from "lucide-react";

import api from "./services/api";
import { useAuth } from "./context/AuthContext";

import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";
import StudentAttendance from "./pages/StudentAttendance";
import StudentAcademics from "./pages/StudentAcademics";
import StudentAnnouncements from "./pages/StudentAnnouncements";
import StudentProfile from "./pages/StudentProfile";
import FacultyProfile from "./pages/FacultyProfile";
import MarksManagement from "./pages/MarksManagement";
import AttendancePlanner from "./pages/AttendancePlanner";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Faculty from "./pages/Faculty";

import StudentRisk from "./pages/StudentRisk";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Attendance from "./pages/Attendance";
import Academics from "./pages/Academics";
import Analytics from "./pages/Analytics";
import RiskPrediction from "./pages/RiskPrediction";
import Announcements from "./pages/Announcements";
import Settings from "./pages/Settings";
import Login from "./pages/Login";


// Dashboard Layout
function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-[#F8F7FC]">

      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">

        <Navbar />

        <main className="p-6 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
}


// University Overview
function Overview() {

  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    api.get("/api/health")
      .then((response) => {
        setStatus(response.data.status || "Unknown");
      })
      .catch(() => {
        setStatus("Disconnected");
      });
  }, []);

  const [currentDate] = useState(() =>
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-[#242238]">
            University Overview
          </h1>

          <p className="mt-2 text-sm text-[#8B879D]">
            Monitor, analyze and improve academic performance.
          </p>

          <div className="flex items-center gap-2 mt-4 text-sm text-[#77738B]">

            <CalendarDays
              size={17}
              className="text-[#7C5CC4]"
            />

            {currentDate}

          </div>

        </div>

        {/* Backend Status */}
        <div className="flex items-center gap-2 bg-white border border-[#EEEAF5] rounded-xl px-4 py-3">

          <Activity
            size={17}
            className="text-[#7C5CC4]"
          />

          <span className="text-sm text-[#77738B]">
            System Status:
          </span>

          <span
            className={`w-2 h-2 rounded-full ${
              status === "healthy"
                ? "bg-green-500"
                : status === "Disconnected"
                ? "bg-red-500"
                : "bg-yellow-500"
            }`}
          />

          <span className="text-sm font-medium">
            {status === "healthy" ? "Online" : status}
          </span>

        </div>

      </div>

      <Dashboard />
    </>
  );
}


// Role Redirect
function RoleRedirect() {
  const { role } = useAuth();

  if (role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  if (role === "faculty") {
    return <Navigate to="/faculty" replace />;
  }

  if (role === "student") {
    return <Navigate to="/student" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
}


// Main Application
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}

        <Route path="/login" element={<Login />} />

        <Route
          path="/unauthorized"
          element={<Unauthorized />}
        />

        {/* Protected Dashboard Layout */}

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >

          {/* Automatic Role Redirect */}

          <Route index element={<RoleRedirect />} />

          {/* Admin Dashboard */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Overview />
              </ProtectedRoute>
            }
          />

          {/* Faculty Dashboard */}

          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={["faculty"]}>
                <FacultyDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/faculty/profile"
            element={
              <ProtectedRoute allowedRoles={["faculty"]}>
                <FacultyProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/faculty-management"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Faculty />
              </ProtectedRoute>
            }
          />

          {/* Student Dashboard */}

          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentProfile />
              </ProtectedRoute>
            }
          />

          {/* Student Attendance */}

          <Route
            path="/student/attendance"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentAttendance />
              </ProtectedRoute>
            }
          />

          {/* Student Attendance Planner */}

          <Route
            path="/student/attendance-planner"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AttendancePlanner />
              </ProtectedRoute>
            }
          />

          {/* Student Academics */}

          <Route
            path="/student/academics"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentAcademics />
              </ProtectedRoute>
            }
          />

          {/* Student Risk Analysis */}

          <Route
            path="/student/risk"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentRisk />
              </ProtectedRoute>
            }
          />

          {/* Student Announcements */}

          <Route
            path="/student/announcements"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentAnnouncements />
              </ProtectedRoute>
            }
          />

          {/* Students Management */}

          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Students />
              </ProtectedRoute>
            }
          />

          {/* Attendance */}

          <Route
            path="/attendance"
            element={
              <ProtectedRoute allowedRoles={["admin", "faculty"]}>
                <Attendance />
              </ProtectedRoute>
            }
          />

          {/* Academics */}

          <Route
            path="/academics"
            element={
              <ProtectedRoute allowedRoles={["admin", "faculty"]}>
                <Academics />
              </ProtectedRoute>
            }
          />

          {/* Marks Management */}

          <Route
            path="/marks-management"
            element={
              <ProtectedRoute allowedRoles={["admin", "faculty"]}>
                <MarksManagement />
              </ProtectedRoute>
            }
          />

          {/* Analytics */}

          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Analytics />
              </ProtectedRoute>
            }
          />

          {/* Risk Prediction */}

          <Route
            path="/risk-prediction"
            element={
              <ProtectedRoute allowedRoles={["admin", "faculty"]}>
                <RiskPrediction />
              </ProtectedRoute>
            }
          />

          {/* Announcements */}

          <Route
            path="/announcements"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Announcements />
              </ProtectedRoute>
            }
          />

          {/* Settings */}

          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Settings />
              </ProtectedRoute>
            }
          />

        </Route>

        {/* Invalid URLs */}

        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;