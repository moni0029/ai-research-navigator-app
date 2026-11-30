import { useState } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

// ============================================
// BRAND LOGO
// ============================================

function BrandLogo() {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/logo.png"
        alt="AI Research Navigator"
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
// LOGIN COMPONENT
// ============================================

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message;

  // INPUT CHANGES

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // LOGIN

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login({
        ...formData,
        rememberMe,
      });

      const requestedPath = location.state?.from?.pathname;

      const destination =
        requestedPath && requestedPath !== "/"
          ? requestedPath
          : "/dashboard";

      navigate(destination, { replace: true });

    } catch (err) {
      setError(
        err.message || "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B19] text-white flex items-center justify-center p-4 md:p-8 relative overflow-hidden">

      {/* BACKGROUND */}

      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />

      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />

      {/* MAIN CONTAINER */}

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-[#0D1427] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">

        {/* LEFT BRANDING */}

        <div className="hidden lg:flex flex-col justify-between p-12 xl:p-16 bg-gradient-to-br from-[#101D38] via-[#10172C] to-[#15112F] relative overflow-hidden">

          <div className="absolute -top-24 -right-24 w-80 h-80 border border-cyan-400/10 rounded-full" />

          <div className="absolute top-24 -right-12 w-64 h-64 border border-purple-400/10 rounded-full" />

          <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl" />

          {/* LOGO */}

          <Link to="/" className="relative z-10 w-fit">
            <BrandLogo />
          </Link>

          {/* INTRODUCTION */}

          <div className="relative z-10 my-16">

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 text-cyan-300 text-xs font-bold tracking-widest uppercase">

              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />

              AI-Powered Research Platform

            </span>

            <h2 className="mt-8 text-4xl xl:text-5xl font-extrabold leading-tight">

              Welcome to Your

              <span className="block mt-2 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Research Universe.
              </span>

            </h2>

            <p className="mt-6 text-slate-400 text-lg leading-8 max-w-md">
              Discover academic literature, analyze research papers,
              identify research gaps, and accelerate your research
              journey with artificial intelligence.
            </p>

            {/* FEATURES */}

            <div className="mt-10 space-y-4">

              {[
                {
                  icon: "📄",
                  title: "AI Paper Analysis",
                  description: "Understand academic papers faster.",
                },
                {
                  icon: "🧪",
                  title: "Intelligent Research Lab",
                  description: "Explore insights and research directions.",
                },
                {
                  icon: "📊",
                  title: "Research Analytics",
                  description: "Discover trends and research patterns.",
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

        {/* RIGHT LOGIN SECTION */}

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-16">

          <div className="w-full max-w-md">

            {/* MOBILE LOGO */}

            <div className="flex lg:hidden justify-center mb-10">

              <Link to="/">
                <BrandLogo />
              </Link>

            </div>

            {/* HEADING */}

            <div className="mb-9">

              <span className="text-cyan-400 text-xs font-bold tracking-[0.2em] uppercase">
                Welcome Back
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold mt-3">
                Sign In
              </h2>

              <p className="text-slate-400 mt-3 leading-6">
                Access your research workspace and continue
                exploring new possibilities.
              </p>

            </div>

            {/* SUCCESS MESSAGE */}

            {successMessage && (
              <div
                role="status"
                className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm"
              >
                {successMessage}
              </div>
            )}

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
              >
                {error}
              </div>
            )}

            {/* LOGIN FORM */}

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Email Address
                </label>

                <div className="relative">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                    ✉
                  </span>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full bg-[#080E1D] border border-slate-700 rounded-xl pl-12 pr-4 py-4 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition-all"
                  />

                </div>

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

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                    🔒
                  </span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full bg-[#080E1D] border border-slate-700 rounded-xl pl-12 pr-14 py-4 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 transition"
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>

                </div>

              </div>

              {/* REMEMBER ME */}

              <div className="flex items-center justify-between gap-3">

                <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-cyan-400 cursor-pointer"
                  />

                  Remember me

                </label>

                <Link
                  to="/forgot-password"
                  className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition"
                >
                  Forgot password?
                </Link>

              </div>

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300 flex items-center justify-center gap-3"
              >

                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In to Your Account
                    <span>→</span>
                  </>
                )}

              </button>

            </form>

            {/* REGISTER */}

            <div className="mt-8 text-center">

              <p className="text-sm text-slate-400">

                Don't have an account?{" "}

                <Link
                  to="/register"
                  className="text-cyan-400 hover:text-cyan-300 font-bold transition"
                >
                  Create Account
                </Link>

              </p>

            </div>

            {/* BACK TO HOME */}

            <div className="mt-8 text-center">

              <Link
                to="/"
                className="text-sm text-slate-500 hover:text-cyan-400 transition"
              >
                ← Back to Home
              </Link>

            </div>

            {/* FOOTER */}

            <div className="mt-10 pt-6 border-t border-slate-800 text-center">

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

export default Login;