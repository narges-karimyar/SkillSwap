import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UsersRound, MapPin } from "lucide-react";
import { apiRequest } from "../../api/client";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function MyMatchesPage() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { apiRequest("/api/dashboard").then((result) => setPeople(result.recommendedPeople || [])).catch((cause) => setError(cause.message)).finally(() => setLoading(false)); }, []);
  return <ProfilePageFrame title="My Matches" description="People whose skills align with yours." icon={UsersRound}>
    {loading ? <EmptyProfileState>Finding people who match your skills...</EmptyProfileState> : error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : people.length ? <div className="grid gap-3 sm:grid-cols-2">{people.map((person) => <article key={person.id} className="rounded-xl border border-[#E3E5F2] bg-white p-4"><div className="flex items-center gap-3">{person.profileImage ? <img src={person.profileImage} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="grid h-11 w-11 place-items-center rounded-full bg-[#EEF0FF] font-bold text-[#454CE5]">{person.name?.[0]}</span>}<div className="min-w-0"><h2 className="truncate font-semibold text-[#29264A]">{person.name}</h2><p className="mt-1 flex items-center gap-1 text-xs text-[#72758C]"><MapPin size={12} />{person.location || "Location not set"}</p></div></div><div className="mt-3 flex flex-wrap gap-1.5">{(person.skillsOffered || []).slice(0, 5).map((skill) => <span key={skill} className="rounded-full bg-[#E8F7F4] px-2.5 py-1 text-xs text-[#168A76]">Teaches {skill}</span>)}</div><Link to="/profile/find-partner" className="mt-4 inline-flex text-sm font-semibold text-[#454CE5] hover:underline">View partners</Link></article>)}</div> : <EmptyProfileState>No matches yet. Add skills you want to learn to your profile so we can recommend people.</EmptyProfileState>}
  </ProfilePageFrame>;
}
