import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, Send, ShieldCheck, UsersRound, X } from "lucide-react";
import ProfilePageFrame from "./ProfilePageFrame";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const getToken = () => localStorage.getItem("skillswapToken") || sessionStorage.getItem("skillswapToken");
const categories = ["All categories", "IT", "Arts", "Music", "Languages", "Cooking", "Sports", "Business", "Other"];

export default function FindPartnerPage() {
  const [users, setUsers] = useState([]);
  const [myUser, setMyUser] = useState(null);
  const [exchanges, setExchanges] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [level, setLevel] = useState("All levels");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("Newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestTarget, setRequestTarget] = useState(null);
  const [offeredSkill, setOfferedSkill] = useState("");
  const [wantedSkill, setWantedSkill] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [requestBusy, setRequestBusy] = useState(false);

  async function loadPeople(search = "") {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const headers = { Authorization: `Bearer ${token}` };
      const [peopleResponse, exchangeResponse, meResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/users${search ? `?q=${encodeURIComponent(search)}` : ""}`, { headers }),
        fetch(`${API_BASE_URL}/api/exchanges`, { headers }),
        fetch(`${API_BASE_URL}/api/users/me`, { headers }),
      ]);
      const [peopleData, exchangeData, meData] = await Promise.all([peopleResponse.json(), exchangeResponse.json(), meResponse.json()]);
      if (!peopleResponse.ok) throw new Error(peopleData.message || "Could not load members.");
      if (!exchangeResponse.ok) throw new Error(exchangeData.message || "Could not load your requests.");
      if (!meResponse.ok) throw new Error(meData.message || "Could not load your profile.");
      setUsers(peopleData.users || []);
      setExchanges(exchangeData.exchanges || []);
      setMyUser(meData.user);
    } catch (loadError) {
      setError(loadError.message || "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadPeople(); }, []);

  const filteredUsers = useMemo(() => {
    const ownId = String(myUser?.id || "");
    const result = users.filter((person) => {
      if (String(person.id) === ownId) return false;
      if (level === "Verified" && !["verified", "pro"].includes(person.memberStatus)) return false;
      if (level === "Free" && person.memberStatus !== "free") return false;
      if (location && !String(person.location || "").toLowerCase().includes(location.toLowerCase())) return false;
      if (category !== "All categories") {
        const all = [...(person.skillsOffered || []), ...(person.skillsWanted || [])].join(" ").toLowerCase();
        const categoryKeys = { IT: ["code", "program", "data", "tech", "web", "software", "python", "react"], Arts: ["art", "design", "draw", "photo", "video", "paint"], Music: ["music", "guitar", "piano", "sing", "drum"], Languages: ["language", "english", "spanish", "french", "arabic", "japanese"], Cooking: ["cook", "baking", "cuisine", "recipe"], Sports: ["sport", "yoga", "fitness", "football", "swimming"], Business: ["business", "market", "finance", "sales", "project"] };
        const keys = categoryKeys[category] || [];
        const categoryMatches = category === "Other" ? !Object.values(categoryKeys).flat().some((key) => all.includes(key)) : keys.some((key) => all.includes(key));
        if (!categoryMatches) return false;
      }
      return true;
    });
    return result.sort((a, b) => sort === "Name" ? a.name.localeCompare(b.name) : new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [users, myUser, level, location, category, sort]);

  function hasPendingRequest(personId) {
    return exchanges.some((exchange) => exchange.status === "pending" && String(exchange.requester?.id || exchange.requester) === String(myUser?.id) && String(exchange.receiver?.id || exchange.receiver) === String(personId));
  }

  function startRequest(person) {
    setRequestTarget(person);
    setOfferedSkill(myUser?.skillsOffered?.[0] || "");
    setWantedSkill(person.skillsOffered?.[0] || "");
    setRequestMessage("");
  }

  async function sendRequest(event) {
    event.preventDefault();
    setRequestBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/exchanges`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ receiverId: requestTarget.id, skillOffered: offeredSkill, skillWanted: wantedSkill, message: requestMessage }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not send the swap request.");
      setExchanges((current) => [result.exchange, ...current]);
      setRequestTarget(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRequestBusy(false);
    }
  }

  return <ProfilePageFrame title="Find Partners" description="Search members by skill, account level, or location and start a skill exchange." icon={UsersRound}>
    <div className="rounded-2xl border border-[#E3E5F2] bg-[#F5F5FF] p-4 sm:p-5">
      <form onSubmit={(event) => { event.preventDefault(); loadPeople(query); }} className="flex gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#DDE0EF] bg-white px-4"><Search size={18} className="shrink-0 text-[#777CF0]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by skill or member name..." className="min-w-0 flex-1 bg-transparent py-3 text-sm text-[#29264A] outline-none placeholder:text-[#9295A8]" /></label>
        <button className="rounded-xl bg-[#454CE5] px-4 py-3 text-sm font-semibold text-white hover:bg-[#373EC9]">Search</button>
      </form>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="text-xs font-medium text-[#72758C]">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]">{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-xs font-medium text-[#72758C]">Member level<select value={level} onChange={(event) => setLevel(event.target.value)} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]"><option>All levels</option><option>Verified</option><option>Free</option></select></label>
        <label className="text-xs font-medium text-[#72758C]">Location<input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Filter by location" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label>
      </div>
      <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#72758C]">Sort by<select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-lg border border-[#DDE0EF] bg-white px-3 py-2 text-sm text-[#29264A]"><option>Newest</option><option>Name</option></select></label>
    </div>
    <div className="mt-5 flex items-center justify-between"><p className="text-sm text-[#72758C]">{loading ? "Finding partners..." : `${filteredUsers.length} ${filteredUsers.length === 1 ? "partner" : "partners"} found`}</p><button type="button" onClick={() => loadPeople(query)} className="text-xs font-semibold text-[#454CE5] hover:underline">Refresh</button></div>
    {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {!loading && !filteredUsers.length && !error && <div className="mt-4 rounded-2xl border border-dashed border-[#DDE0EF] bg-white p-8 text-center text-sm text-[#72758C]">No members match those filters. Try changing your search or filters.</div>}
    <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filteredUsers.map((person) => <article key={person.id} className="flex min-h-64 flex-col rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#777CF0]/50 hover:shadow-md">
      <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3">{person.profileImage ? <img src={person.profileImage} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" /> : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] font-bold text-[#454CE5]">{person.name?.[0]?.toUpperCase() || "?"}</span>}<div className="min-w-0"><h3 className="truncate font-bold text-[#29264A]">{person.name}</h3><p className="mt-0.5 flex items-center gap-1 text-xs text-[#85889C]"><MapPin size={12} />{person.location || "Location not set"}</p></div></div>{person.memberStatus !== "free" && <span title={person.memberStatus === "pro" ? "Pro Instructor" : "Verified Member"} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EEF0FF] px-2 py-1 text-xs font-semibold text-[#454CE5]"><ShieldCheck size={13} />{person.memberStatus === "pro" ? "Pro" : "Verified"}</span>}</div>
      {person.bio && <p className="mt-3 line-clamp-2 text-sm text-[#5F6278]">{person.bio}</p>}
      <div className="mt-4"><p className="text-xs font-semibold text-[#72758C]">Teaches</p><div className="mt-2 flex flex-wrap gap-1.5">{person.skillsOffered?.length ? person.skillsOffered.map((skill) => <span key={skill} className="rounded-full bg-[#E8F7F4] px-2.5 py-1 text-xs font-medium text-[#168A76]">{skill}</span>) : <span className="text-xs italic text-[#9295A8]">No skills listed</span>}</div></div>
      <div className="mt-3"><p className="text-xs font-semibold text-[#72758C]">Wants to learn</p><div className="mt-2 flex flex-wrap gap-1.5">{person.skillsWanted?.length ? person.skillsWanted.map((skill) => <span key={skill} className="rounded-full bg-[#EEF0FF] px-2.5 py-1 text-xs font-medium text-[#454CE5]">{skill}</span>) : <span className="text-xs italic text-[#9295A8]">No skills listed</span>}</div></div>
      <button type="button" disabled={hasPendingRequest(person.id)} onClick={() => startRequest(person)} className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#454CE5] px-4 py-3 text-sm font-semibold text-white hover:bg-[#373EC9] disabled:cursor-not-allowed disabled:bg-[#A8ABF4]"><Send size={15} />{hasPendingRequest(person.id) ? "Request sent" : "Send swap request"}</button>
    </article>)}</div>
    {requestTarget && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#29264A]/40 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="request-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 id="request-title" className="text-xl font-bold text-[#29264A]">Request a swap with {requestTarget.name}</h2><button type="button" onClick={() => setRequestTarget(null)} aria-label="Close request form" className="rounded-lg p-2 text-[#72758C] hover:bg-[#F5F5FF]"><X size={18} /></button></div><form onSubmit={sendRequest} className="mt-5 space-y-4"><label className="block text-sm font-medium text-[#5F6278]">Skill you can teach<select required value={offeredSkill} onChange={(event) => setOfferedSkill(event.target.value)} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm">{myUser?.skillsOffered?.length ? myUser.skillsOffered.map((skill) => <option key={skill}>{skill}</option>) : <option value="">Add a skill to your profile first</option>}</select></label><label className="block text-sm font-medium text-[#5F6278]">Skill you want to learn<select required value={wantedSkill} onChange={(event) => setWantedSkill(event.target.value)} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm">{requestTarget.skillsOffered?.length ? requestTarget.skillsOffered.map((skill) => <option key={skill}>{skill}</option>) : <option value="">This member has no offered skills yet</option>}</select></label><label className="block text-sm font-medium text-[#5F6278]">Message (optional)<textarea value={requestMessage} onChange={(event) => setRequestMessage(event.target.value)} maxLength={1000} rows={3} placeholder="Introduce yourself and suggest how to swap skills" className="mt-1 w-full resize-y rounded-lg border border-[#DDE0EF] px-3 py-2.5 text-sm" /></label><button type="submit" disabled={requestBusy || !offeredSkill || !wantedSkill} className="inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9] disabled:opacity-60"><Send size={15} />{requestBusy ? "Sending..." : "Send request"}</button></form></section></div>}
  </ProfilePageFrame>;
}
