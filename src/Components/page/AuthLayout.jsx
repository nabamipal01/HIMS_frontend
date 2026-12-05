
import hospital from "../../assets/hospital.png";
import {
  HeartPulse,
  Stethoscope,
  CalendarDays,
  BedDouble,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const features = [
  { icon: Stethoscope, label: <>Manage<br />Patients</> },
  { icon: CalendarDays, label: <>Schedule<br />Appointments</> },
  { icon: BedDouble, label: <>Track<br />Admissions</> },
  { icon: ChartNoAxesColumnIncreasing, label: <>Monitor<br />Reports</> },
];

export default function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen overflow-x-hidden bg-[#f5f8ff]">
      {/* Left: Hospital background */}
      <section className="relative hidden min-h-screen w-[56%] flex-col justify-between overflow-hidden lg:flex">
        <img
          src={hospital}
          alt="Hospital building"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-[#064b91]/85 via-[#0755a0]/55 to-[#001f50]/90" />

        <div className="absolute -left-28 -top-32 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative z-10 px-10 pt-12 xl:px-16 xl:pt-14">
          <div className="flex items-center gap-5 text-white">
            <div className="flex h-[82px] w-[82px] shrink-0 items-center justify-center rounded-full bg-white">
              <HeartPulse
                size={58}
                strokeWidth={2.2}
                className="text-[#07549d]"
              />
            </div>

            <div className="h-[88px] w-[2px] shrink-0 bg-white/90" />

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
                <span className="text-sm font-medium leading-5 xl:text-base">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Right: Shared authentication panel */}
      <section className="relative flex min-h-screen w-full items-center justify-center bg-[#f5f8ff] px-5 py-8 sm:px-8 lg:absolute lg:right-0 lg:top-0 lg:z-20 lg:w-[47%] lg:clip-path-login lg:px-10 xl:px-12">
        <div className="pointer-events-none absolute right-8 top-8 hidden text-blue-200/80 lg:block">
          <svg
            width="90"
            height="90"
            viewBox="0 0 90 90"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="30" y="0" width="30" height="90" rx="5" />
            <rect x="0" y="30" width="90" height="30" rx="5" />
          </svg>
        </div>

        <div className="relative z-10 my-auto w-full max-w-[510px] rounded-[29px] border border-white/80 bg-white/95 px-6 py-8 shadow-[0_15px_55px_rgba(35,91,160,0.12)] sm:px-10 sm:py-9 xl:px-12">
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <HeartPulse size={36} className="shrink-0 text-blue-700" />
            <span className="text-xl font-bold text-slate-900">
              Hospital Management System
            </span>
          </div>

          {children}
        </div>
      </section>
    </main>
  );
}
