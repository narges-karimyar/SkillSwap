import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react";
import { registerUser } from "../../../api/auth";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      await registerUser({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      });
      navigate("/login", {
        replace: true,
        state: { message: "Account created successfully. Please log in." },
      });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#fafaff] px-4 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-indigo-950/5 lg:min-h-[680px] lg:grid-cols-2">
        <section className="relative flex flex-col justify-between overflow-hidden bg-[#454CE5] p-8 text-white sm:p-12 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full border-[48px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#F4A35F]/20 blur-3xl" />
          <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em]"><Sparkles size={14} /> Join the community</div>
          <div className="relative z-10 my-14 max-w-lg lg:my-0">
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Your knowledge can change someone’s day.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/80">Create your profile, share the skills you know, and find people who can teach you something new.</p>
          </div>
          <div className="relative z-10 border-t border-white/20 pt-6 text-sm text-white/75">Everyone has something to teach and something to learn.</div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">SkillSwap</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Create your account</h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">Join the community and start exchanging skills.</p>

            {errorMessage && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}

            <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-gray-700">Your name</label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#454CE5] focus-within:ring-4 focus-within:ring-[#454CE5]/10">
                  <UserRound size={18} className="shrink-0 text-gray-400" />
                  <input id="name" name="name" type="text" autoComplete="name" required minLength={2} placeholder="Your full name" className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400" />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="mb-2 block text-sm font-semibold text-gray-700">Email address</label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#454CE5] focus-within:ring-4 focus-within:ring-[#454CE5]/10">
                  <Mail size={18} className="shrink-0 text-gray-400" />
                  <input id="register-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400" />
                </div>
              </div>

              <div>
                <label htmlFor="register-password" className="mb-2 block text-sm font-semibold text-gray-700">Create a password</label>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#454CE5] focus-within:ring-4 focus-within:ring-[#454CE5]/10">
                  <LockKeyhole size={18} className="shrink-0 text-gray-400" />
                  <input id="register-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400" />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="shrink-0 text-gray-400 transition hover:text-gray-700">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </div>
                <p className="mt-1.5 text-xs text-gray-400">Use at least 8 characters.</p>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-gray-500"><input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-[#454CE5]" />I agree to the community guidelines and terms of service.</label>

              <button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#454CE5] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-[#373EC9] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Creating account…" : "Create account"} {!isSubmitting && <ArrowRight size={17} />}</button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">Already have an account? <a href="/login" className="font-bold text-[#454CE5] hover:underline">Log in</a></p>
          </div>
        </section>
      </div>
    </main>
  );
}
