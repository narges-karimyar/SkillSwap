import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { apiRequest } from "../../api/client";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function MessagesPage() {
  const [exchanges, setExchanges] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [userId, setUserId] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const loadExchanges = useCallback(async () => {
    try {
      const [exchangeData, meData] = await Promise.all([apiRequest("/api/exchanges"), apiRequest("/api/users/me")]);
      setExchanges((exchangeData.exchanges || []).filter((exchange) => ["accepted", "completion_pending", "completed"].includes(exchange.status)));
      setUserId(String(meData.user?.id || "")); setError("");
    } catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadExchanges(); }, [loadExchanges]);
  useEffect(() => {
    if (!active) { setMessages([]); return; }
    let cancelled = false;
    apiRequest(`/api/messages/${active._id}`).then((result) => { if (!cancelled) setMessages(result.messages || []); }).catch((cause) => { if (!cancelled) setError(cause.message); });
    return () => { cancelled = true; };
  }, [active]);

  async function send(event) {
    event.preventDefault();
    if (!text.trim() || !active) return;
    setSending(true); setError("");
    try {
      const result = await apiRequest(`/api/messages/${active._id}`, { method: "POST", body: JSON.stringify({ body: text.trim() }) });
      setMessages((current) => [...current, result.message]); setText("");
    } catch (cause) { setError(cause.message); }
    finally { setSending(false); }
  }

  return <ProfilePageFrame title="Messages" description="Conversations with partners from your accepted skill exchanges." icon={MessageCircle}>
    {error && <p role="alert" className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <EmptyProfileState>Loading conversations...</EmptyProfileState> : exchanges.length ? <div className="grid min-h-[500px] overflow-hidden rounded-2xl border border-[#E3E5F2] bg-white md:grid-cols-[240px_1fr]">
      <aside className="border-b border-[#E3E5F2] bg-[#F7F7FF] p-3 md:border-b-0 md:border-r">{exchanges.map((exchange) => { const other = String(exchange.requester?._id || exchange.requester?.id || exchange.requester) === userId ? exchange.receiver : exchange.requester; return <button key={exchange._id} onClick={() => setActive(exchange)} className={`mb-1 w-full rounded-xl p-3 text-left ${active?._id === exchange._id ? "bg-white text-[#454CE5] shadow-sm" : "text-[#5F6278] hover:bg-white"}`}><p className="truncate text-sm font-semibold">{other?.name || "SkillSwap member"}</p><p className="mt-1 truncate text-xs">{exchange.skillOffered} ↔ {exchange.skillWanted}</p></button>; })}</aside>
      <section className="flex min-h-[480px] flex-col">{active ? <><div className="border-b border-[#ECEEF6] px-4 py-3"><h2 className="font-bold">{String(active.requester?._id || active.requester?.id || active.requester) === userId ? active.receiver?.name : active.requester?.name}</h2><p className="text-xs text-[#72758C]">{active.skillOffered} for {active.skillWanted}</p></div><div className="flex-1 space-y-3 overflow-y-auto bg-[#FCFCFF] p-4">{messages.length ? messages.map((message) => <div key={message._id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${String(message.sender?._id || message.sender?.id || message.sender) === userId ? "ml-auto bg-[#454CE5] text-white" : "bg-white text-[#29264A] shadow-sm"}`}><p>{message.body}</p><p className={`mt-1 text-[10px] ${String(message.sender?._id || message.sender?.id || message.sender) === userId ? "text-white/70" : "text-[#9295A8]"}`}>{message.createdAt ? new Date(message.createdAt).toLocaleString() : ""}</p></div>) : <p className="py-10 text-center text-sm text-[#9295A8]">Start the conversation with your partner.</p>}</div><form onSubmit={send} className="flex gap-2 border-t border-[#ECEEF6] p-3"><input value={text} onChange={(event) => setText(event.target.value)} maxLength={5000} placeholder="Write a message..." className="min-w-0 flex-1 rounded-xl border border-[#DDE0EF] px-3 py-2.5 text-sm" /><button disabled={sending || !text.trim()} className="inline-flex items-center gap-2 rounded-xl bg-[#454CE5] px-4 text-sm font-semibold text-white disabled:opacity-50"><Send size={15} />Send</button></form></> : <div className="grid flex-1 place-items-center p-5 text-sm text-[#9295A8]">Choose a conversation to see messages.</div>}</section>
    </div> : <EmptyProfileState>Messages are available after a partner accepts your swap request.</EmptyProfileState>}
  </ProfilePageFrame>;
}
