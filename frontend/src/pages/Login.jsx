import { useState } from "react";

import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ChartNoAxesCombined,
  Users,
  BrainCircuit,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { session, loading: authLoading } = useAuth();
  console.log("Active session:", Boolean(session));
console.log("Auth loading:", authLoading);

  // Login functionality
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        throw error;
      }

    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Users,
      title: "Student Management",
      description: "Manage student records efficiently.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "University Analytics",
      description: "Transform academic data into insights.",
    },
    {
      icon: BrainCircuit,
      title: "Risk Assessment",
      description: "Identify students who need academic support.",
    },
  ];
  if (authLoading) {
  return (
    <div className="min-h-screen flex items-center
                    justify-center bg-[#F8F7FC]">
      <LoaderCircle
        size={36}
        className="animate-spin text-[#7C5CC4]"
      />
    </div>
  );
}

if (session) {
  return <Navigate to="/" replace />;
}

  return (
    <div className="min-h-screen grid grid-cols-1
                    lg:grid-cols-2 bg-[#F8F7FC]">

      {/* Left Branding Section */}
      <div className="hidden lg:flex flex-col
                      justify-between bg-[#7C5CC4]
                      text-white p-12 xl:p-16">

        {/* Logo */}
        <div className="flex items-center gap-3">

          <div className="w-12 h-12 rounded-xl
                          bg-white/20 flex items-center
                          justify-center">
            <GraduationCap size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              UniSmart
            </h1>

            <p className="text-xs text-white/70">
              Smart University Dashboard
            </p>
          </div>

        </div>

        {/* Main Content */}
        <div>

          <span className="inline-block bg-white/15
                           px-4 py-2 rounded-full
                           text-xs font-medium mb-6">
            Intelligent Academic Management
          </span>

          <h2 className="text-4xl xl:text-5xl
                         font-bold leading-tight">

            Smarter insights.
            <br />
            Better education.

          </h2>

          <p className="text-white/75 mt-5
                        leading-relaxed max-w-md">

            A unified platform for managing student
            performance, monitoring attendance and
            identifying academic risks.

          </p>

          {/* Features */}
          <div className="space-y-6 mt-10">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >

                  <div className="w-12 h-12 rounded-xl
                                  bg-white/15 flex
                                  items-center justify-center
                                  shrink-0">

                    <Icon size={23} />

                  </div>

                  <div>

                    <h3 className="font-semibold text-sm">
                      {feature.title}
                    </h3>

                    <p className="text-xs text-white/70 mt-1">
                      {feature.description}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-white/60">
          © 2026 UniSmart. Smart University Dashboard.
        </p>

      </div>

      {/* Right Login Section */}
      <div className="flex items-center justify-center
                      p-6 sm:p-12">

        <div className="w-full max-w-md">

          {/* Login Icon */}
          <div className="w-14 h-14 rounded-2xl
                          bg-[#EDE7FA] text-[#7C5CC4]
                          flex items-center justify-center
                          mb-6">

            <LockKeyhole size={27} />

          </div>

          <h2 className="text-3xl font-bold text-[#242238]">
            Welcome back!
          </h2>

          <p className="text-sm text-[#8B879D] mt-3 mb-8">
            Sign in to access your university dashboard.
          </p>

          {/* Login Form */}
          <form
            onSubmit={handleLogin}
            className="space-y-6"
          >

            {/* Email */}
            <div>

              <label
                htmlFor="email"
                className="block text-sm font-medium
                           text-[#242238] mb-2"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3
                              bg-white border border-[#EEEAF5]
                              rounded-xl px-4 py-3
                              focus-within:border-[#A78BFA]">

                <Mail
                  size={19}
                  className="text-[#8B879D]"
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent
                             outline-none text-sm"
                />

              </div>
            </div>

            {/* Password */}
            <div>

              <label
                htmlFor="password"
                className="block text-sm font-medium
                           text-[#242238] mb-2"
              >
                Password
              </label>

              <div className="flex items-center gap-3
                              bg-white border border-[#EEEAF5]
                              rounded-xl px-4 py-3
                              focus-within:border-[#A78BFA]">

                <LockKeyhole
                  size={19}
                  className="text-[#8B879D]"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-transparent
                             outline-none text-sm"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="text-[#8B879D]
                             hover:text-[#7C5CC4]
                             cursor-pointer"
                >

                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}

                </button>

              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="bg-[#FCE7EB] text-[#C54F6C]
                           rounded-xl p-4 text-sm"
              >
                {error}
              </div>
            )}

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center
                         justify-center gap-3
                         bg-[#7C5CC4] text-white
                         rounded-xl py-3.5
                         font-medium text-sm
                         hover:bg-[#6847B2]
                         transition cursor-pointer
                         disabled:opacity-60"
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}

            </button>

          </form>

          <div className="flex items-center justify-center
                          gap-2 mt-8 text-xs text-[#8B879D]">

            <LockKeyhole size={14} />

            Secure university access

          </div>

        </div>
      </div>
    </div>
  );
}

export default Login;