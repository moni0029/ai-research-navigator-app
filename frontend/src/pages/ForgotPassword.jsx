import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await forgotPassword(email);

      setMessage(response.message);
    } catch (err) {
      setError(err.message || "Unable to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-cyan-500/20">
              AI
            </div>

            <h1 className="text-2xl font-extrabold text-white">
              Research<span className="text-cyan-400">Navigator</span>
            </h1>
          </div>

          <h2 className="text-3xl font-extrabold text-white">
            Forgot Password?
          </h2>

          <p className="text-slate-400 mt-3">
            Enter your registered email address to receive a password reset link.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-7 md:p-9 shadow-2xl">

          {message && (
            <div className="mb-5 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Registered Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-500/20"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

          </form>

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

export default ForgotPassword;