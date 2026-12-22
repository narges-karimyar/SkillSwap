import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, BarChart3, BookOpen, ChevronRight, CreditCard, LayoutDashboard, LogOut, Menu, ShieldCheck, Users, UserCheck, Repeat2, X } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const adminRequest = async (path, options = {}) => {
  const token = localStorage.getItem("skillswapToken") || sessionStorage.getItem("skillswapToken");
  const response = await fetch(`${API_BASE_URL}/api/admin${path}`, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), Authorization: `Bearer ${token}`, ...options.headers },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || "Admin request failed.");
  return result;
};

const links = [
  ["Overview", "/admin", LayoutDashboard],
  ["Users", "/admin/users", Users],
  ["Exchanges", "/admin/exchanges", Repeat2],
  ["Instructor applications", "/admin/applications", UserCheck],
  ["Courses", "/admin/courses", BookOpen],
  ["Reports", "/admin/reports", ShieldCheck],
  ["Finance", "/admin/finance", CreditCard],
  ["Analytics", "/admin/analytics", BarChart3],
  ["Activity log", "/admin/activity", Activity],
];

export default function AdminLayout() {
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    adminRequest("/dashboard").then(() => setAuthError("")).catch((error) => setAuthError(error.message)).finally(() => setChecking(false));
  }, []);

  function logout() {
    localStorage.removeItem("skillswapToken");
    localStorage.removeItem("skillswapUser");
    sessionStorage.removeItem("skillswapToken");
    sessionStorage.removeItem("skillswapUser");
    window.dispatchEvent(new Event("skillswap-auth-changed"));
    navigate("/login");
  }

  const sidebar = <div className="flex h-full flex-col bg-white p-4 text-[#29264A] sm:p-5">
    <div className="mb-7 flex items-center justify-between"><a href="/admin" className="text-xl font-extrabold tracking-tight">SkillSwap<span className="text-[#454CE5]">.</span><span className="ml-2 rounded-md bg-[#EEF0FF] px-2 py-1 align-middle text-[10px] font-bold uppercase tracking-wider text-[#454CE5]">Admin</span></a><button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-[#72758C] lg:hidden" aria-label="Close admin navigation"><X size={20} /></button></div>
    <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9295A8]">Workspace</p>
    <nav aria-label="Admin navigation" className="flex-1 space-y-1">{links.map(([label, href, Icon], index) => <NavLink key={href} to={href} end={index === 0} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-[#EEF0FF] text-[#454CE5]" : "text-[#72758C] hover:bg-[#F7F7FF] hover:text-[#29264A]"}`}><Icon size={17} />{label}<ChevronRight size={14} className="ml-auto opacity-50" /></NavLink>)}</nav>
    <div className="border-t border-[#ECEEF6] pt-3"><div className="mb-3 flex items-center gap-2 px-3 text-xs text-[#72758C]"><Activity size={14} /> Admin workspace</div><button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={17} />Log out</button></div>
  </div>;

  if (checking) return <main className="grid min-h-screen place-items-center bg-[#F7F7FF] text-sm text-[#72758C]">Checking administrator access…</main>;
  if (authError) return <main className="grid min-h-screen place-items-center bg-[#F7F7FF] p-5"><section className="max-w-md rounded-2xl border border-[#E3E5F2] bg-white p-7 text-center shadow-sm"><ShieldCheck size={32} className="mx-auto text-[#454CE5]" /><h1 className="mt-3 text-xl font-bold text-[#29264A]">Admin access required</h1><p className="mt-2 text-sm text-[#72758C]">{authError}</p><button onClick={() => navigate("/login")} className="mt-5 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white">Go to sign in</button></section></main>;

  return <div className="min-h-screen bg-[#F7F7FF] text-[#29264A] lg:flex">
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#E3E5F2] lg:block">{sidebar}</aside>
    {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden"><button onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-[#29264A]/40" aria-label="Close navigation overlay" /><aside className="relative h-full w-72 max-w-[85vw] shadow-xl">{sidebar}</aside></div>}
    <div className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#E3E5F2] bg-white/95 px-4 backdrop-blur sm:px-7"><button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-[#454CE5] hover:bg-[#EEF0FF] lg:hidden" aria-label="Open admin navigation"><Menu size={20} /></button><div className="flex-1"><p className="text-xs text-[#9295A8]">SkillSwap / Administration</p><p className="text-sm font-bold">Control center</p></div><span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF0FF] px-3 py-1.5 text-xs font-semibold text-[#454CE5]"><ShieldCheck size={14} />Administrator</span></header><main className="mx-auto max-w-[1500px] p-4 sm:p-7"><Outlet /></main></div>
  </div>;
}
