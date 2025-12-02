import React, { useState } from "react";
import { Mail, Eye, EyeOff, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../redux/slices/authSlices";
import type { AppDispatch, RootState } from "../../app/store";

export default function Login() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    dispatch(loginUser({ username, email, password }))
      .unwrap()
      .then(() => {
        navigate("/dashboard"); // redirect after success
      })
      .catch(() => {});
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-[#0F172A]">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div
            className="w-24 h-24 rounded-lg mx-auto"
            style={{
              background:
                "linear-gradient(135deg,var(--brand-primary),var(--brand-primary-light))",
            }}
          />
          <h2 className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">
            Login Account
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg"
        >
          {/* USERNAME */}
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
              Username
            </label>
            <div className="relative">
              <input
                type="text"
                className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent focus:outline-none"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <User className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
            </div>
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-3 text-gray-400"
              >
                {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <p className="text-red-500 text-sm font-medium">{error}</p>
          )}

          {/* REMEMBER + FORGOT */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
              <input type="checkbox" className="rounded border-gray-300" />
              Remember
            </label>
            <Link
              to="/forgot-password"
              className="text-(--brand-primary)] hover:underline"
            >
              Forgot?
            </Link>
          </div>

          {/* BUTTON */}
          <button
            disabled={loading}
            className="w-full bg-brand-primary text-white py-3 rounded-md hover:bg-brand-primary-light transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {/* REDIRECT */}
          <div className="text-center text-sm">
            <span className="text-gray-600 dark:text-gray-300">
              Don't have an account?{" "}
            </span>
            <Link
              to="/register"
              className="text-(--brand-primary)] hover:underline"
            >
              Create account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

