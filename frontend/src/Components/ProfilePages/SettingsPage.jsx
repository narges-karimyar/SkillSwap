import { useEffect, useState } from "react";
import { Bell, KeyRound, Save, Settings, UserRound } from "lucide-react";
import { apiRequest } from "../../api/client";

const defaultPreferences = {
  theme: "light",
  swapRequests: true,
  newMessages: true,
  newReviews: true,
  emailAlerts: false,
  sounds: true,
  desktopNotifications: false,
};

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("skillswapUser") || sessionStorage.getItem("skillswapUser") || "null");
  } catch {
    return null;
  }
}

function Switch({ checked, onChange, label }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-[#454CE5] focus:ring-offset-2 ${checked ? "bg-[#454CE5]" : "bg-slate-300"}`}><span className={`h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[18px]" : "translate-x-1"}`} /></button>;
}

function PreferenceRow({ label, checked, onChange, description }) {
  return <div className="flex items-center justify-between gap-4 py-1.5"><div><p className="text-[13px] font-medium text-[#29264A]">{label}</p>{description && <p className="mt-0.5 text-[11px] text-[#72758C]">{description}</p>}</div><Switch label={label} checked={checked} onChange={onChange} /></div>;
}

export default function SettingsPage() {
  const user = getCurrentUser();
  const userKey = user?.id || user?.email || "guest";
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordStatus, setPasswordStatus] = useState({ message: "", error: false });
  const [saveMessage, setSaveMessage] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const saved = JSON.parse(localStorage.getItem(`skillswapSettings:${userKey}`) || "{}");
      setPreferences({ ...defaultPreferences, ...saved, theme: "light" });
    } catch {
      setPreferences(defaultPreferences);
    }
    apiRequest("/api/users/me").then(({ user: savedUser }) => {
      if (!active) return;
      setPreferences((current) => ({ ...current, ...(savedUser.notificationPreferences || {}) }));
    }).catch(() => {});
    return () => { active = false; };
  }, [userKey]);

  function updatePreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaveMessage("");
  }

  function savePreferences(event) {
    event.preventDefault();
    localStorage.setItem(`skillswapSettings:${userKey}`, JSON.stringify(preferences));
    const { swapRequests, newMessages, newReviews, emailAlerts } = preferences;
    apiRequest("/api/users/me", { method: "PATCH", body: JSON.stringify({ notificationPreferences: { swapRequests, newMessages, newReviews, emailAlerts } }) })
      .then(() => { window.dispatchEvent(new CustomEvent("skillswap-settings-changed", { detail: preferences })); setSaveMessage("Your preferences have been saved."); })
      .catch((error) => setSaveMessage(error.message));
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordStatus({ message: "", error: false });
    if (passwords.newPassword.length < 8) {
      setPasswordStatus({ message: "Your new password must have at least 8 characters.", error: true });
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordStatus({ message: "The new passwords do not match.", error: true });
      return;
    }
    const token = localStorage.getItem("skillswapToken") || sessionStorage.getItem("skillswapToken");
    if (!token) {
      setPasswordStatus({ message: "Sign in to change your password.", error: true });
      return;
    }
    setIsSavingPassword(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await fetch(`${baseUrl}/api/auth/password`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not update your password.");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordStatus({ message: "Your password has been updated.", error: false });
    } catch (error) {
      setPasswordStatus({ message: error.message || "Could not reach the server. Please try again.", error: true });
    } finally {
      setIsSavingPassword(false);
    }
  }

  const inputClass = "mt-1.5 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A] outline-none placeholder:text-[#9295A8] focus:border-[#454CE5] focus:ring-1 focus:ring-[#454CE5]";

  return (
    <div className="mx-auto max-w-3xl space-y-4 text-[#29264A]">
      <section className="rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm sm:p-6">
        <h3 className="flex items-center gap-2 text-base font-bold"><UserRound size={17} className="text-[#454CE5]" />Account Information</h3>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-[#72758C]">Name</dt><dd className="mt-1 font-semibold">{user?.name || "Your name"}</dd></div><div><dt className="text-[#72758C]">Email</dt><dd className="mt-1 font-semibold">{user?.email || "Sign in to see your email"}</dd></div><div><dt className="text-[#72758C]">Member since</dt><dd className="mt-1 font-semibold">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</dd></div></dl>
      </section>

      <form onSubmit={savePreferences} className="space-y-4">
        <section className="rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm sm:p-6">
          <h3 className="flex items-center gap-2 text-base font-bold"><Settings size={17} className="text-[#454CE5]" />Appearance</h3>
          <div className="mt-3"><p className="text-sm font-semibold">Light mode</p><p className="mt-1 text-xs text-[#72758C]">SkillSwap uses its light brand theme across the site.</p></div>
        </section>

        <section className="rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm sm:p-6">
          <h3 className="flex items-center gap-2 text-base font-bold"><KeyRound size={17} className="text-[#454CE5]" />Change Password</h3>
          <div className="mt-3 space-y-2.5">
            <label className="block text-xs font-semibold text-[#6E7188]">Current Password<input className={inputClass} type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} required /></label>
            <label className="block text-xs font-semibold text-[#6E7188]">New Password<input className={inputClass} type="password" autoComplete="new-password" minLength={8} placeholder="Min. 8 characters" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} required /></label>
            <label className="block text-xs font-semibold text-[#6E7188]">Confirm New Password<input className={inputClass} type="password" autoComplete="new-password" minLength={8} placeholder="Repeat password" value={passwords.confirmPassword} onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })} required /></label>
          </div>
          {passwordStatus.message && <p role="status" className={`mt-3 text-xs ${passwordStatus.error ? "text-rose-300" : "text-emerald-300"}`}>{passwordStatus.message}</p>}
          <button disabled={isSavingPassword} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#373EC9] disabled:cursor-wait disabled:opacity-60"><KeyRound size={14} />{isSavingPassword ? "Updating…" : "Update Password"}</button>
        </section>

        <section className="rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm sm:p-6">
          <h3 className="flex items-center gap-2 text-base font-bold"><Bell size={17} className="text-[#454CE5]" />Notification Preferences</h3>
          <div className="mt-2 space-y-0.5">
            <PreferenceRow label="Swap requests" checked={preferences.swapRequests} onChange={(value) => updatePreference("swapRequests", value)} />
            <PreferenceRow label="New messages" checked={preferences.newMessages} onChange={(value) => updatePreference("newMessages", value)} />
            <PreferenceRow label="New reviews" checked={preferences.newReviews} onChange={(value) => updatePreference("newReviews", value)} />
            <PreferenceRow label="Email alerts (optional)" checked={preferences.emailAlerts} onChange={(value) => updatePreference("emailAlerts", value)} />
          </div>
          <button className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#DDE0EF] px-4 py-2.5 text-sm font-semibold text-[#454CE5] transition hover:bg-[#F7F7FF]"><Save size={14} />Save Preferences</button>
          {saveMessage && <p role="status" className="mt-2 text-xs text-emerald-300">{saveMessage}</p>}
          <div className="my-5 border-t border-[#ECEEF6]" />
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9295A8]">On this device</p>
          <PreferenceRow label="Sounds" description="Toggle for calls and a short tone for messages" checked={preferences.sounds} onChange={(value) => updatePreference("sounds", value)} />
          <div className="flex items-center justify-between gap-3 py-1.5"><div><p className="text-[13px] font-medium text-[#29264A]">Desktop notifications</p><p className="mt-0.5 text-[11px] text-[#72758C]">See calls and messages when SkillSwap is in the background</p>{preferences.desktopNotifications && <p className="mt-1 text-[11px] text-emerald-700">Browser notifications are enabled for this device.</p>}</div><button type="button" onClick={async () => {
            if (!preferences.desktopNotifications && !("Notification" in window)) { setSaveMessage("This browser does not support desktop notifications."); return; }
            if (!preferences.desktopNotifications && Notification.permission !== "granted") {
              const permission = await Notification.requestPermission();
              if (permission !== "granted") { setSaveMessage("Notification permission was not granted."); return; }
            }
            updatePreference("desktopNotifications", !preferences.desktopNotifications);
          }} className="rounded-lg border border-[#DDE0EF] px-3 py-2 text-xs font-semibold text-[#454CE5] transition hover:bg-[#F7F7FF]">{preferences.desktopNotifications ? "Enabled" : "Allow"}</button></div>
        </section>
      </form>
    </div>
  );
}
