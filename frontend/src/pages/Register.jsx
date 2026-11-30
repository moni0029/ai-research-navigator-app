import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ============================================
// BRAND LOGO
// ============================================

function BrandLogo() {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/logo.png"
        alt="AI Research Navigator Logo"
        className="w-14 h-14 object-contain rounded-xl"
      />

      <div>
        <h1 className="text-xl font-extrabold text-white">
          AI Research
        </h1>

        <p className="text-cyan-400 font-bold">
          Navigator
        </p>
      </div>
    </div>
  );
}

// ============================================
// REGISTER COMPONENT
// ============================================

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    university: "",
    research_interests: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ============================================
  // HANDLE INPUT CHANGES
  // ============================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ============================================
  // HANDLE REGISTRATION
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      await register(formData);

      navigate("/login", {
        replace: true,
        state: {
          message: "Account created successfully. Please sign in.",
        },
      });

    } catch (err) {
      setError(
        err.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // REGISTRATION PAGE
  // ============================================

  return (
    <div className="min-h-screen bg-[#070B19] text-white flex items-center justify-center p-4 md:p-8 relative overflow-hidden">

      {/* BACKGROUND EFFECTS */}

      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />

      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />

      {/* MAIN CONTAINER */}

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-[#0D1427] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">

        {/* ================================= */}
        {/* LEFT BRANDING SECTION */}
        {/* ================================= */}

        <div className="hidden lg:flex flex-col justify-between p-12 xl:p-16 bg-gradient-to-br from-[#101D38] via-[#10172C] to-[#15112F] relative overflow-hidden">

          {/* DECORATIVE EFFECTS */}

          <div className="absolute -top-24 -right-24 w-80 h-80 border border-cyan-400/10 rounded-full" />

          <div className="absolute top-24 -right-12 w-64 h-64 border border-purple-400/10 rounded-full" />

          <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl" />

          {/* BRAND LOGO */}

          <Link
            to="/"
            className="relative z-10 w-fit"
          >
            <BrandLogo />
          </Link>

          {/* CONTENT */}

          <div className="relative z-10 my-16">

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 text-cyan-300 text-xs font-bold tracking-widest uppercase">

              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />

              Join the Research Community

            </span>

            <h2 className="mt-8 text-4xl xl:text-5xl font-extrabold leading-tight">

              Your Research Journey

              <span className="block mt-2 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Starts Here.
              </span>

            </h2>

            <p className="mt-6 text-slate-400 text-lg leading-8 max-w-md">
              Create your account and access intelligent research
              tools designed to simplify literature discovery,
              paper analysis, and academic exploration.
            </p>

            {/* BENEFITS */}

            <div className="mt-10 space-y-4">

              {[
                {
                  icon: "🔬",
                  title: "Explore Research",
                  description: "Discover academic literature and new ideas.",
                },
                {
                  icon: "🤖",
                  title: "AI-Powered Insights",
                  description: "Analyze papers and identify research gaps.",
                },
                {
                  icon: "📚",
                  title: "Personal Research Library",
                  description: "Organize and manage your saved papers.",
                },
              ].map((item, index) => (

                <div
                  key={index}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-cyan-400/30 transition"
                >

                  <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center text-xl">
                    {item.icon}
                  </div>

                  <div>
                    <h3 className="font-bold text-white">
                      {item.title}
                    </h3>

                    <p className="text-sm text-slate-400 mt-1">
                      {item.description}
                    </p>
                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* FOOTER */}

          <div className="relative z-10 flex justify-between items-center text-xs text-slate-500">

            <span>
              © {new Date().getFullYear()} AI Research Navigator
            </span>

            <span>
              Research Smarter. Discover More.
            </span>

          </div>

        </div>

        {/* ================================= */}
        {/* RIGHT REGISTRATION SECTION */}
        {/* ================================= */}

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">

          <div className="w-full max-w-md">

            {/* MOBILE BRAND */}

            <div className="flex lg:hidden justify-center mb-8">

              <Link
                to="/"
                className="flex items-center gap-3"
              >
                <BrandLogo />
              </Link>

            </div>

            {/* HEADING */}

            <div className="mb-7">

              <span className="text-cyan-400 text-xs font-bold tracking-[0.2em] uppercase">
                Create Your Account
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold mt-3">
                Get Started
              </h2>

              <p className="text-slate-400 mt-3 leading-6">
                Join the AI-powered research workspace.
              </p>

            </div>

            {/* ERROR MESSAGE */}

            {error && (

              <div
                role="alert"
                className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
              >
                {error}
              </div>

            )}

            {/* REGISTRATION FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >

              {/* FULL NAME */}

              <div>

                <label
                  htmlFor="full_name"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Full Name
                </label>

                <input
                  id="full_name"
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  className="w-full bg-[#080E1D] border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition"
                />

              </div>

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full bg-[#080E1D] border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition"
                />

              </div>

              {/* UNIVERSITY */}

              <div>

                <label
                  htmlFor="university"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  University / Institution
                </label>

                <input
                  id="university"
                  type="text"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  placeholder="Enter your university"
                  required
                  autoComplete="organization"
                  className="w-full bg-[#080E1D] border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition"
                />

              </div>

              {/* RESEARCH INTERESTS */}

              <div>

                <label
                  htmlFor="research_interests"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Research Interests
                </label>

                <textarea
                  id="research_interests"
                  name="research_interests"
                  value={formData.research_interests}
                  onChange={handleChange}
                  placeholder="Example: AI, Machine Learning, NLP"
                  rows={2}
                  required
                  className="w-full bg-[#080E1D] border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition resize-none"
                />

              </div>

              {/* PASSWORD */}

              <div>

                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Password
                </label>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full bg-[#080E1D] border border-slate-700 rounded-xl px-4 py-3.5 pr-14 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 transition"
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>

                </div>

                <p className="text-xs text-slate-500 mt-2">
                  Use at least 8 characters.
                </p>

              </div>

              {/* CONFIRM PASSWORD */}

              <div>

                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Confirm Password
                </label>

                <div className="relative">

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    autoComplete="new-password"
                    className="w-full bg-[#080E1D] border border-slate-700 rounded-xl px-4 py-3.5 pr-14 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 transition"
                  >
                    {showConfirmPassword ? "🙈" : "👁"}
                  </button>

                </div>

              </div>

              {/* TERMS */}

              <label className="flex items-start gap-3 text-sm text-slate-400 cursor-pointer pt-1">

                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-cyan-400 cursor-pointer"
                />

                <span>
                  I agree to the{" "}
                  <span className="text-cyan-400">
                    Terms and Conditions
                  </span>{" "}
                  and Privacy Policy.
                </span>

              </label>

              {/* CREATE ACCOUNT BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300 flex items-center justify-center gap-3 mt-3"
              >

                {loading ? (

                  <>
                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Creating Account...
                  </>

                ) : (

                  <>
                    Create Your Account
                    <span>→</span>
                  </>

                )}

              </button>

            </form>

            {/* LOGIN LINK */}

            <div className="mt-7 text-center">

              <p className="text-sm text-slate-400">

                Already have an account?{" "}

                <Link
                  to="/login"
                  className="text-cyan-400 hover:text-cyan-300 font-bold transition"
                >
                  Sign In
                </Link>

              </p>

            </div>

            {/* BACK TO HOME */}

            <div className="mt-6 text-center">

              <Link
                to="/"
                className="text-sm text-slate-500 hover:text-cyan-400 transition"
              >
                ← Back to Home
              </Link>

            </div>

            {/* FOOTER */}

            <div className="mt-8 pt-6 border-t border-slate-800 text-center">

              <p className="text-xs text-slate-600">
                AI Research Navigator · Your Intelligent Research Workspace
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;