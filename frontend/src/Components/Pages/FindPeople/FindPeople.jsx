import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, UsersRound } from "lucide-react";

export default function FindPeople() {
  const navigate = useNavigate();
  const signedIn = Boolean(localStorage.getItem("skillswapToken") || sessionStorage.getItem("skillswapToken"));
  useEffect(() => {
    if (signedIn) navigate("/profile/find-partner", { replace: true });
  }, [navigate, signedIn]);

  if (signedIn) return <main className="grid min-h-[50vh] place-items-center text-sm text-[#72758C]">Opening the member directory…</main>;
  return <main className="grid min-h-[60vh] place-items-center bg-[#F7F7FF] px-4 py-12"><section className="max-w-lg rounded-3xl border border-[#E3E5F2] bg-white p-8 text-center shadow-sm"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#454CE5]"><UsersRound size={26} /></span><h1 className="mt-5 text-2xl font-bold text-[#29264A]">Find your learning partner</h1><p className="mt-3 text-sm leading-6 text-[#72758C]">Sign in to search real SkillSwap members, filter by skills, and send a swap request.</p><Link to="/login" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#454CE5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#373EC9]"><Search size={16} />Sign in to find partners</Link></section></main>;
}
