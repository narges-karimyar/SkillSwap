import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { loginUser } from "../../../api/auth";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const result = await loginUser({
        email: formData.get("email"),
        password: formData.get("password"),
      });

      const rememberMe = formData.get("remember") === "on";
      const storage = rememberMe ? localStorage : sessionStorage;
      localStorage.removeItem("skillswapToken");
      localStorage.removeItem("skillswapUser");
      sessionStorage.removeItem("skillswapToken");
      sessionStorage.removeItem("skillswapUser");
      storage.setItem("skillswapToken", result.token);
      storage.setItem("skillswapUser", JSON.stringify(result.user));
      window.dispatchEvent(new Event("skillswap-auth-changed"));
      navigate(result.user?.role === "admin" ? "/admin" : "/profile", { replace: true });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#fafaff] px-4 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-indigo-950/5 lg:min-h-[650px] lg:grid-cols-2">
        <section className="relative flex flex-col justify-between overflow-hidden bg-[#454CE5] p-8 text-white sm:p-12 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full border-[48px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#F4A35F]/20 blur-3xl" />
          <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em]"><Sparkles size={14} /> Welcome back</div>
          <div className="relative z-10 my-14 max-w-lg lg:my-0">
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Your next skill swap is waiting.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/80">Pick up where you left off, meet your learning partners, and keep growing together.</p>
          </div>
          <div className="relative z-10 border-t border-white/20 pt-6 text-sm text-white/75">Learn something new. Share what you know.</div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">SkillSwap</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Log in to your account</h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">Welcome back! Enter your details to continue.</p>

            {location.state?.message && <p role="status" className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{location.state.message}</p>}
            {errorMessage && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">Email address</label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#454CE5] focus-within:ring-4 focus-within:ring-[#454CE5]/10">
                  <Mail size={18} className="shrink-0 text-gray-400" />
                  <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3"><label htmlFor="password" className="text-sm font-semibold text-gray-700">Password</label><a href="/forgot-password" className="text-xs font-semibold text-[#454CE5] hover:underline">Forgot password?</a></div>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#454CE5] focus-within:ring-4 focus-within:ring-[#454CE5]/10">
                  <LockKeyhole size={18} className="shrink-0 text-gray-400" />
                  <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required minLength={8} placeholder="Enter your password" className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400" />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="shrink-0 text-gray-400 transition hover:text-gray-700">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600"><input type="checkbox" name="remember" className="h-4 w-4 rounded border-gray-300 accent-[#454CE5]" />Remember me</label>

              <button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#454CE5] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-[#373EC9] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Logging in…" : "Log in"} {!isSubmitting && <ArrowRight size={17} />}</button>
            </form>

            <p className="mt-7 text-center text-sm text-gray-500">New to SkillSwap? <a href="/signup" className="font-bold text-[#454CE5] hover:underline">Create an account</a></p>
          </div>
        </section>
      </div>
    </main>
  );
}
