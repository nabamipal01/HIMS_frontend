import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import hospital from "../../assets/hospital.png";
import {
  HeartPulse,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  Stethoscope,
  CalendarDays,
  BedDouble,
  ChartNoAxesColumnIncreasing,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../Context/AuthContext";
import api from "../APIs/axios";

const features = [
  { icon: Stethoscope,              label: <><span>Manage</span><br /><span>Patients</span></> },
  { icon: CalendarDays,             label: <><span>Schedule</span><br /><span>Appointments</span></> },
  { icon: BedDouble,                label: <><span>Track</span><br /><span>Admissions</span></> },
  { icon: ChartNoAxesColumnIncreasing, label: <><span>Monitor</span><br /><span>Reports</span></> },
];

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe]     = useState(false);
  const [form, setForm]                 = useState({ email: "", password: "" });
  const [message, setMessage]           = useState("");

  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      // 1. Get CSRF token from the JSON response body
      const csrfRes = await api.get("/auth/csrf/");
      const csrfToken =
        csrfRes.data?.csrfToken ||
        csrfRes.data?.csrf_token ||
        csrfRes.data?.token ||
        csrfRes.data?.data?.csrfToken;

      if (!csrfToken) {
        throw new Error("CSRF token not received from server.");
      }

      // 2. Manually plant the cookie so Django can verify both sides
      document.cookie = `csrftoken=${csrfToken}; path=/`;

      // 3. Login — send token in header
      const response = await api.post(
        "/auth/login/",
        { email: form.email, password: form.password },
        { headers: { "X-CSRFToken": csrfToken } }
      );

      // 4. Extract access token and user
      const { access, user: userData } = response.data.data;

      if (!access || !userData) {
        throw new Error("Access token or user not returned by server.");
      }

      // 5. Persist via AuthContext (also fetches role)
      await login(access, userData);

      // 6. Navigate to dashboard
      navigate("/dashboard");

    } catch (err) {
      console.error("Login error:", err.response?.data || err);
      const errData = err.response?.data?.error;
      setMessage(
        errData?.message ||
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    }
  };

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#f5f8ff]">

      {/* LEFT: Hospital image and branding */}
      <section className="relative hidden min-h-screen w-[56%] overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <img
          src={hospital}
          alt="Hospital"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#064b91]/85 via-[#0755a0]/55 to-[#001f50]/90" />
        <div className="absolute -left-28 -top-32 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative z-10 px-10 pt-12 xl:px-16 xl:pt-14">
          <div className="flex items-center gap-5 text-white">
            <div className="flex h-[82px] w-[82px] shrink-0 items-center justify-center rounded-full bg-white">
              <HeartPulse size={58} strokeWidth={2.2} className="text-[#07549d]" />
            </div>
            <div className="h-[88px] w-[2px] bg-white/90" />
            <div>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight xl:text-[35px]">
                Hospital Management System
              </h1>
              <p className="mt-4 text-base text-blue-50 xl:text-xl">
                Better Care. A Healthier Tomorrow.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 bg-gradient-to-t from-[#00234f]/90 via-[#00234f]/60 to-transparent px-5 pb-10 pt-16 xl:px-8">
          <div className="grid grid-cols-4">
            {features.map(({ icon: Icon, label }, index) => (
              <div
                key={index}
                className={`flex flex-col items-center justify-center gap-3 px-2 text-center text-white ${
                  index !== 0 ? "border-l border-white/35" : ""
                }`}
              >
                <Icon size={35} strokeWidth={2} />
                <span className="text-sm font-medium leading-5 xl:text-base">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT: Login form */}
      <section className="relative flex min-h-screen w-full items-center justify-center bg-[#f5f8ff] px-5 py-10 lg:absolute lg:right-0 lg:top-0 lg:z-20 lg:w-[47%] lg:px-12">
        <div className="pointer-events-none absolute right-8 top-8 hidden text-blue-200/80 lg:block">
          <svg width="90" height="90" viewBox="0 0 90 90" fill="currentColor">
            <rect x="30" y="0" width="30" height="90" rx="5" />
            <rect x="0" y="30" width="90" height="30" rx="5" />
          </svg>
        </div>

        <div className="relative z-0 w-full max-w-[510px] rounded-[29px] border border-white/80 bg-white/95 px-6 py-9 shadow-[0_15px_55px_rgba(35,91,160,0.12)] sm:px-10 sm:py-10 xl:px-12">

          <div className="mb-7 flex items-center justify-center gap-3 lg:hidden">
            <HeartPulse size={36} className="text-blue-700" />
            <span className="text-xl font-bold text-slate-900">Hospital Management System</span>
          </div>

          <div className="mb-5 flex justify-center">
            <div className="relative flex h-[76px] w-[76px] items-center justify-center text-[#0860ad]">
              <svg viewBox="0 0 100 100" className="h-full w-full" fill="currentColor" aria-label="Medical logo" role="img">
                <rect x="37" y="4" width="26" height="92" rx="5" />
                <rect x="4" y="37" width="92" height="26" rx="5" />
                <path d="M28 72 Q49 35 77 29 Q60 51 48 69 Q40 79 28 72Z" fill="white" />
                <path d="M35 70 Q50 46 72 34 Q57 54 43 70" fill="#0860ad" />
              </svg>
            </div>
          </div>

          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-[#10234b] sm:text-[36px]">
              Welcome Back
            </h2>
            <p className="mt-3 text-base text-[#15264a]">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div className="relative">
              <UserRound size={23} strokeWidth={1.8} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]" />
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Username or Email"
                autoComplete="username"
                aria-label="Username or Email"
                required
                className="h-[59px] w-full rounded-[14px] border border-[#cbd6e7] bg-white pl-[70px] pr-4 text-base text-slate-800 outline-none transition placeholder:text-[#697c9c] focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <LockKeyhole size={23} strokeWidth={1.8} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#14284d]" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
                autoComplete="current-password"
                aria-label="Password"
                required
                className="h-[59px] w-full rounded-[14px] border border-[#cbd6e7] bg-white pl-[70px] pr-14 text-base text-slate-800 outline-none transition placeholder:text-[#697c9c] focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-[#263b5c] hover:text-blue-700"
              >
                {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
              </button>
            </div>

            {/* Remember me / Forgot password */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#15264a]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-5 w-5 rounded border-slate-300 accent-blue-700"
                />
                Remember Me
              </label>
              <Link to="/forgot-password" className="text-sm font-medium text-blue-600 hover:text-blue-800 sm:text-base">
                Forgot Password?
              </Link>
            </div>

            {/* Error message */}
            {message && (
              <p role="status" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {message}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="flex h-[60px] w-full items-center justify-center gap-3 rounded-[15px] bg-gradient-to-r from-[#0860a9] to-[#0755a2] text-lg font-semibold text-white shadow-md shadow-blue-900/15 transition hover:from-[#064e90] hover:to-[#063f83] active:scale-[0.99]"
            >
              Login
              <ArrowRight size={23} />
            </button>

          </form>

          <p className="mt-7 text-center text-sm text-[#172746] sm:text-base">
            Don't have an account?{" "}
            <Link to="/register" className="font-medium text-blue-600 hover:text-blue-800">
              Register here
            </Link>
          </p>

        </div>
      </section>
    </main>
  );
}

export default Login;
