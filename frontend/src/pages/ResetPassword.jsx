import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/api";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword(token, password);

      setSuccess(response.message);

      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: {
            message: "Password reset successful. Please log in.",
          },
        });
      }, 2000);

    } catch (err) {
      setError(err.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-extrabold text-xl">
              AI
            </div>

            <h1 className="text-2xl font-extrabold text-white">
              Research<span className="text-cyan-400">Navigator</span>
            </h1>
          </div>

          <h2 className="text-3xl font-extrabold text-white">
            Create New Password
          </h2>

          <p className="text-slate-400 mt-3">
            Choose a secure password for your account.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7 md:p-9 shadow-2xl">

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
              {success}
            </div>
          )}

          {!token ? (
            <div className="text-center">
              <p className="text-red-400 mb-5">
                This reset link is missing its token.
              </p>

              <Link
                to="/forgot-password"
                className="text-cyan-400 hover:text-cyan-300 font-semibold"
              >
                Request another reset link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  New Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 pr-16 text-white outline-none focus:border-cyan-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Confirm New Password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all"
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>

            </form>
          )}

          <div className="text-center mt-7">
            <Link
              to="/login"
              className="text-cyan-400 hover:text-cyan-300 font-semibold text-sm"
            >
              ← Back to Login
            </Link>
          </div>

        </div>

        <p className="text-center text-xs text-slate-600 mt-7">
          AI Research Navigator · Your Research Workspace
        </p>

      </div>
    </div>
  );
}

export default ResetPassword;