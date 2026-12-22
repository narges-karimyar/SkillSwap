import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Phone, Plus, Video } from "lucide-react";
import { apiRequest } from "../../api/client";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function CallLogsPage() {
  const [sessions, setSessions] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try {
      const [sessionData, exchangeData] = await Promise.all([apiRequest("/api/sessions"), apiRequest("/api/exchanges")]);
      setSessions(sessionData.sessions || []);
      setExchanges((exchangeData.exchanges || []).filter((item) => ["accepted", "completion_pending"].includes(item.status)));
      setError("");
    } catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function createSession(event) {
    event.preventDefault(); setSaving(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/api/sessions", { method: "POST", body: JSON.stringify({ exchangeId: form.get("exchangeId"), title: form.get("title"), scheduledAt: form.get("scheduledAt"), durationMinutes: Number(form.get("durationMinutes")), meetingUrl: form.get("meetingUrl") }) });
      setShowForm(false); await load();
    } catch (cause) { setError(cause.message); }
    finally { setSaving(false); }
  }

  async function updateSession(session, status) {
    try { await apiRequest(`/api/sessions/${session._id}`, { method: "PATCH", body: JSON.stringify({ status }) }); await load(); }
    catch (cause) { setError(cause.message); }
  }

  return <ProfilePageFrame title="Call Logs" description="Schedule learning calls and review your session history." icon={Phone}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-[#72758C]">Sessions for accepted exchanges</p><button disabled={!exchanges.length} onClick={() => setShowForm((open) => !open)} className="inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><Plus size={16} />Schedule session</button></div>
    {error && <p role="alert" className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {showForm && <form onSubmit={createSession} className="mb-4 grid gap-3 rounded-xl border border-[#E3E5F2] bg-[#F7F7FF] p-4 sm:grid-cols-2"><label className="text-xs font-semibold text-[#72758C] sm:col-span-2">Exchange<select name="exchangeId" required className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white p-2.5 text-sm">{exchanges.map((exchange) => <option key={exchange._id} value={exchange._id}>{exchange.skillOffered} for {exchange.skillWanted}</option>)}</select></label><label className="text-xs font-semibold text-[#72758C]">Session title<input name="title" required maxLength={160} placeholder="Practice session" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white p-2.5 text-sm" /></label><label className="text-xs font-semibold text-[#72758C]">Date and time<input name="scheduledAt" type="datetime-local" required min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white p-2.5 text-sm" /></label><label className="text-xs font-semibold text-[#72758C]">Duration (minutes)<input name="durationMinutes" type="number" min="15" max="480" defaultValue="60" required className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white p-2.5 text-sm" /></label><label className="text-xs font-semibold text-[#72758C]">Meeting URL (optional)<input name="meetingUrl" type="url" placeholder="https://..." className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white p-2.5 text-sm" /></label><button disabled={saving} className="w-fit rounded-lg bg-[#454CE5] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Scheduling..." : "Schedule"}</button></form>}
    {loading ? <EmptyProfileState>Loading sessions...</EmptyProfileState> : sessions.length ? <div className="space-y-3">{sessions.map((session) => <article key={session._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E5F2] bg-white p-4"><div className="flex items-start gap-3"><span className="rounded-xl bg-[#EEF0FF] p-2 text-[#454CE5]"><Video size={18} /></span><div><h2 className="font-semibold text-[#29264A]">{session.title}</h2><p className="mt-1 text-sm text-[#72758C]">{session.exchange?.skillOffered || "Skill exchange"} · {session.scheduledAt ? new Date(session.scheduledAt).toLocaleString() : "Time not set"}</p><p className="mt-1 text-xs capitalize text-[#9295A8]">{session.status} · {session.durationMinutes} min</p>{session.meetingUrl && <a href={session.meetingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#454CE5]"><CalendarDays size={13} />Open meeting</a>}</div></div>{session.status === "scheduled" && <div className="flex gap-2"><button onClick={() => updateSession(session, "completed")} className="rounded-lg bg-[#EEF0FF] px-3 py-2 text-xs font-semibold text-[#454CE5]">Mark complete</button><button onClick={() => updateSession(session, "cancelled")} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">Cancel</button></div>}</article>)}</div> : <EmptyProfileState>{exchanges.length ? "No sessions yet. Schedule one with an accepted exchange." : "Accept a swap request before scheduling a session."}</EmptyProfileState>}
  </ProfilePageFrame>;
}
