import React, { useMemo, useState } from "react";
import { Eye, EyeOff, LockKeyhole, MailCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { tryApiRequests } from "../utils/apiFallback";

const buildResetRequests = (payload) => [
  { method: "post", url: "/reset-password", data: payload },
  { method: "post", url: "/password-reset/confirm", data: payload },
  { method: "post", url: "/password-reset/reset", data: payload },
  { method: "post", url: "/auth/reset-password", data: payload },
  { method: "post", url: "/api/auth/reset-password", data: payload },
];

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const initialEmail = query.get("email") || query.get("user") || "";
  const initialToken =
    query.get("token") || query.get("resetToken") || query.get("code") || "";

  const [formData, setFormData] = useState({
    email: initialEmail,
    token: initialToken,
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validate = () => {
    const nextErrors = {};

    if (!formData.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!formData.token.trim()) {
      nextErrors.token = "Reset token is missing from the link.";
    }

    if (!formData.password) {
      nextErrors.password = "New password is required.";
    } else if (formData.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your new password.";
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    setServerError("");
    setSuccessMessage("");

    const payload = {
      email: formData.email.trim(),
      token: formData.token.trim(),
      password: formData.password,
      newPassword: formData.password,
      confirmPassword: formData.confirmPassword,
      cpass: formData.confirmPassword,
      npass: formData.password,
    };

    try {
      const response = await tryApiRequests(buildResetRequests(payload), {
        validateResponse: (apiResponse) => {
          const data = apiResponse?.data || {};
          if (String(data.flag || "").trim() === "0") return false;
          if (data.success === false) return false;
          return true;
        },
      });

      setSuccessMessage(
        response.data?.message || "Password reset successful. Please log in.",
      );
      window.setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to reset password. Please use the latest reset link.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-amber-50 px-4 py-12">
      <div className="mx-auto w-full max-w-lg rounded-3xl border border-amber-100 bg-white/95 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)]">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-400 text-white shadow-lg">
            <LockKeyhole className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Reset Password</h1>
          <p className="mt-2 text-sm text-slate-500">
            Set a new password for your RENTGO account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email
            </label>
            <div className="relative">
              <MailCheck className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full rounded-2xl border bg-slate-50 py-3 pl-11 pr-4 outline-none transition ${
                  errors.email ? "border-red-400" : "border-slate-200 focus:border-amber-400 focus:bg-white"
                }`}
                placeholder="Enter your email"
              />
            </div>
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Reset Token
            </label>
            <input
              type="text"
              name="token"
              value={formData.token}
              onChange={handleChange}
              className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 outline-none transition ${
                errors.token ? "border-red-400" : "border-slate-200 focus:border-amber-400 focus:bg-white"
              }`}
              placeholder="Token from your reset link"
            />
            {errors.token && <p className="mt-1 text-sm text-red-600">{errors.token}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 pr-12 outline-none transition ${
                  errors.password ? "border-red-400" : "border-slate-200 focus:border-amber-400 focus:bg-white"
                }`}
                placeholder="Enter your new password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 pr-12 outline-none transition ${
                  errors.confirmPassword ? "border-red-400" : "border-slate-200 focus:border-amber-400 focus:bg-white"
                }`}
                placeholder="Confirm your new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
            )}
          </div>

          {serverError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          {successMessage && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {successMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Remembered your password?{" "}
          <Link to="/login" className="font-semibold text-amber-600 hover:text-amber-700">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;
