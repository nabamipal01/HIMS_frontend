
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HeartPulse,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import AuthLayout from "../../../components/layouts/AuthLayout";

export default function Registration() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
    setError(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (form.password.length < 8) {
      setError(true);
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(true);
      setMessage("Passwords do not match.");
      return;
    }

    // Connect your registration API here.
    setError(false);
    setMessage(
      "Your details are valid. Connect your registration API to continue."
    );
  };

  const inputClass =
    "h-[42px] w-full rounded-[10px]  border border-[#cbd6e7] bg-white pl-[48px] pr-10 text-sm text-slate-800 outline-none transition placeholder:text-[#697c9c] focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <AuthLayout>
      {/* Registration heading */}
      <div className="mb-2 text-center">
        <div className=" flex justify-center">
          <div className="flex h-[60px] w-[76px] items-center justify-center text-[#0860ad]">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full"
              fill="currentColor"
              role="img"
              aria-label="Medical logo"
            >
              <rect x="37" y="4" width="26" height="92" rx="5" />
              <rect x="4" y="37" width="92" height="26" rx="5" />
              <path
                d="M28 72 Q49 35 77 29 Q60 51 48 69 Q40 79 28 72Z"
                fill="white"
              />
              <path
                d="M35 70 Q50 46 72 34 Q57 54 43 70"
                fill="#0860ad"
              />
            </svg>
          </div>
        </div>

        <h2 className="text-3xl font-bold tracking-tight text-[#10234b] sm:text-[36px]">
          Create Account
        </h2>

        <p className="mt-2 text-base text-[#15264a]">
          Register for hospital system access
        </p>
      </div>

      <div className="mb-4 flex items-center justify-center gap-2 text-sm font-medium text-blue-700">
        <ShieldCheck size={18} />
        Secure Staff Registration
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#15264a]">
            Full Name
          </label>
          <div className="relative">
            <UserRound
              size={21}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]"
            />
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter full name"
              autoComplete="name"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#15264a]">
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={21}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]"
            />
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@hospital.com"
              autoComplete="email"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#15264a]">
            Phone Number
          </label>
          <div className="relative">
            <Phone
              size={21}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]"
            />
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
              autoComplete="tel"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#15264a]">
            Password
          </label>
          <div className="relative">
            <LockKeyhole
              size={21}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]"
            />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#263b5c] hover:text-blue-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[#15264a]">
            Confirm Password
          </label>
          <div className="relative">
            <LockKeyhole
              size={21}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]"
            />
            <input
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              autoComplete="new-password"
              minLength={8}
              required
              className={inputClass}
            />
            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#263b5c] hover:text-blue-700"
            >
              {showConfirmPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>
        </div>

        {message && (
          <p
            role="status"
            className={`rounded-lg p-3 text-sm ${error
              ? "bg-red-50 text-red-700"
              : "bg-blue-50 text-blue-800"
              }`}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          className="flex h-[56px] w-full items-center justify-center gap-3 rounded-[15px] bg-gradient-to-r from-[#0860a9] to-[#0755a2] text-lg font-semibold text-white shadow-md shadow-blue-900/15 transition hover:from-[#064e90] hover:to-[#063f83] active:scale-[0.99]"
        >
          Create Account
          <ArrowRight size={22} />
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[#172746] sm:text-base">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-blue-600 hover:text-blue-800"
        >
          Sign in
        </Link>
      </p>


    </AuthLayout>
  );
}
