import { useCallback, useEffect, useState } from "react";
import { Check, Repeat2, X } from "lucide-react";
import { apiRequest } from "../../api/client";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function SwapRequestsPage() {
  const [exchanges, setExchanges] = useState([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [exchangeData, meData] = await Promise.all([apiRequest("/api/exchanges"), apiRequest("/api/users/me")]);
      setExchanges(exchangeData.exchanges || []);
      setUserId(String(meData.user?.id || ""));
      setError("");
    } catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function update(exchange, status) {
    const id = exchange._id || exchange.id;
    setBusy(id); setError("");
    try {
      await apiRequest(`/api/exchanges/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
    } catch (cause) { setError(cause.message); }
    finally { setBusy(""); }
  }

  const requests = exchanges.filter((exchange) => exchange.status === "pending");
  return <ProfilePageFrame title="Swap Requests" description="Review incoming requests and follow the requests you have sent." icon={Repeat2}>
    {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <EmptyProfileState>Loading your requests...</EmptyProfileState> : requests.length ? <div className="space-y-3">{requests.map((exchange) => {
      const incoming = String(exchange.receiver?._id || exchange.receiver?.id || exchange.receiver) === userId;
      const other = incoming ? exchange.requester : exchange.receiver;
      return <article key={exchange._id} className="rounded-xl border border-[#E3E5F2] bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-[#29264A]">{incoming ? `${other?.name || "A member"} sent you a request` : `Request sent to ${other?.name || "a member"}`}</h2><p className="mt-1 text-sm text-[#72758C]">Teach <strong>{exchange.skillOffered}</strong> in exchange for learning <strong>{exchange.skillWanted}</strong>.</p>{exchange.message && <p className="mt-2 rounded-lg bg-[#F7F7FF] p-3 text-sm text-[#5F6278]">{exchange.message}</p>}</div><span className="rounded-full bg-[#FFF4EA] px-2.5 py-1 text-xs font-semibold text-[#A85B22]">Pending</span></div>{incoming ? <div className="mt-4 flex gap-2"><button disabled={busy === exchange._id} onClick={() => update(exchange, "accepted")} className="inline-flex items-center gap-1 rounded-lg bg-[#454CE5] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><Check size={15} />Accept</button><button disabled={busy === exchange._id} onClick={() => update(exchange, "declined")} className="inline-flex items-center gap-1 rounded-lg border border-[#DDE0EF] px-3 py-2 text-sm font-semibold text-[#72758C] disabled:opacity-50"><X size={15} />Decline</button></div> : <button disabled={busy === exchange._id} onClick={() => update(exchange, "cancelled")} className="mt-4 rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 disabled:opacity-50">Cancel request</button>}</article>;
    })}</div> : <EmptyProfileState>No pending requests right now.</EmptyProfileState>}
  </ProfilePageFrame>;
}
