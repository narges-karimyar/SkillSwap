import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { apiRequest } from "../../api/client";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { const result = await apiRequest("/api/notifications"); setNotifications(result.notifications || []); setUnread(result.unreadCount || 0); setError(""); }
    catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function markAllRead() {
    try { await apiRequest("/api/notifications/read-all", { method: "PATCH" }); await load(); }
    catch (cause) { setError(cause.message); }
  }
  async function markRead(item) {
    if (item.readAt) return;
    try { await apiRequest(`/api/notifications/${item._id}/read`, { method: "PATCH" }); await load(); }
    catch (cause) { setError(cause.message); }
  }

  return <ProfilePageFrame title="Notifications" description="Updates about your account and skill exchanges." icon={Bell}>
    <div className="mb-4 flex items-center justify-between"><p className="text-sm text-[#72758C]">{unread} unread</p><button disabled={!unread} onClick={markAllRead} className="inline-flex items-center gap-2 rounded-lg border border-[#DDE0EF] px-3 py-2 text-sm font-semibold text-[#454CE5] disabled:opacity-50"><CheckCheck size={16} />Mark all read</button></div>
    {error && <p role="alert" className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <EmptyProfileState>Loading notifications...</EmptyProfileState> : notifications.length ? <div className="space-y-2">{notifications.map((item) => <button key={item._id} type="button" onClick={() => markRead(item)} className={`block w-full rounded-xl border p-4 text-left transition ${item.readAt ? "border-[#E3E5F2] bg-white" : "border-[#C7C9FA] bg-[#F5F5FF]"}`}><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-[#29264A]">{item.message}</p><p className="mt-2 text-xs text-[#9295A8]">{item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}</p></div>{!item.readAt && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#454CE5]" aria-label="Unread" />}</div></button>)}</div> : <EmptyProfileState>You’re all caught up.</EmptyProfileState>}
  </ProfilePageFrame>;
}
