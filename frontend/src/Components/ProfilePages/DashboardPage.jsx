import { useEffect, useState } from "react";
import { Bell, Check, Clock3, ExternalLink, Handshake, Pencil, Search, Send, ShieldCheck, Star, UsersRound } from "lucide-react";
import { apiRequest } from "../../api/client";

function Metric({ title, value, detail }) {
  return <article className="rounded-xl border border-[#E3E5F2] bg-white p-4 shadow-sm"><p className="text-xs font-medium text-[#72758C]">{title}</p><p className="mt-2 text-2xl font-bold text-[#29264A]">{value}</p><p className="mt-1 text-xs text-[#9295A8]">{detail}</p></article>;
}

function Panel({ title, icon: Icon, action, children, className = "" }) {
  return <section className={`overflow-hidden rounded-xl border border-[#E3E5F2] bg-white shadow-sm ${className}`}><div className="flex items-center justify-between border-b border-[#ECEEF6] px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-[#29264A]"><Icon size={15} className="text-[#777CF0]" />{title}</h2>{action}</div>{children}</section>;
}

function Empty({ children }) {
  return <p className="flex min-h-20 items-center justify-center px-4 py-4 text-center text-sm text-[#85889C]">{children}</p>;
}

function PanelLink({ href, children }) {
  return <a href={href} className="text-xs font-semibold text-[#454CE5] hover:text-[#373EC9]">{children} ›</a>;
}

export default function DashboardPage({ user, profileImage, onImageChange, skillsKnown, skillsToLearn, experience, portfolio, onEditProfile }) {
  const [showApplication, setShowApplication] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationMessage, setApplicationMessage] = useState("");
  const [submittingApplication, setSubmittingApplication] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(user?.instructorStatus || "none");
  const [dashboard, setDashboard] = useState(null);
  const [dashboardError, setDashboardError] = useState("");

  useEffect(() => {
    apiRequest("/api/dashboard").then((result) => {
      setDashboard(result);
      setApplicationStatus(result.instructorJourney?.application?.status || result.user?.instructorStatus || "none");
    }).catch((error) => setDashboardError(error.message));
  }, []);

  async function submitApplication(event) {
    event.preventDefault();
    setApplicationError("");
    setApplicationMessage("");
    setSubmittingApplication(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await apiRequest("/api/instructors/application", { method: "POST", body: JSON.stringify({
          teachingSkills: String(form.get("teachingSkills") || "").split(",").map((value) => value.trim()).filter(Boolean),
          teachingExperience: form.get("teachingExperience"),
          instructorBio: form.get("instructorBio"),
          portfolioUrl: form.get("portfolioUrl"),
          sampleLesson: form.get("sampleLesson"),
          commissionAgreement: form.get("commissionAgreement") === "on",
        }) });
      setApplicationMessage(result.message || "Your application is waiting for admin review.");
      setApplicationStatus("pending");
      window.dispatchEvent(new Event("skillswap-auth-changed"));
      setShowApplication(false);
    } catch (error) {
      setApplicationError(error.message);
    } finally {
      setSubmittingApplication(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1500px] space-y-4 text-[#29264A]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3E5F2] bg-white px-5 py-5 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <label className="relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#EEF0FF] text-lg font-bold text-[#454CE5]" title="Change profile photo">
            {profileImage ? <img src={profileImage} alt="Profile" className="h-full w-full object-cover" /> : user?.name?.[0] || "?"}
            <input type="file" accept="image/*" aria-label="Upload profile image" className="absolute inset-0 cursor-pointer opacity-0" onChange={onImageChange} />
          </label>
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-bold text-[#29264A]">Welcome back, {user?.name || "there"}</h1><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${user?.memberStatus === "verified" || user?.memberStatus === "pro" ? "bg-[#EEF0FF] text-[#454CE5]" : "bg-[#F1F2F6] text-[#72758C]"}`}>{user?.memberStatus !== "free" && <ShieldCheck size={13} />}{user?.memberStatus === "pro" ? "Pro Instructor" : user?.memberStatus === "verified" ? "Verified Member" : "Free Member"}</span></div><p className="mt-1 text-sm text-[#72758C]">Find a partner whose skills fit yours and send your first request.</p><div className="mt-2 flex flex-wrap gap-2">{skillsKnown.slice(0, 3).map((skill) => <span key={`teach-${skill}`} className="rounded-md bg-[#E8F7F4] px-2.5 py-1 text-xs font-medium text-[#168A76]">Teaches {skill}</span>)}{skillsToLearn.slice(0, 3).map((skill) => <span key={`learn-${skill}`} className="rounded-md bg-[#EEF0FF] px-2.5 py-1 text-xs font-medium text-[#454CE5]">Learning {skill}</span>)}</div></div>
        </div>
        <div className="flex shrink-0 gap-2"><button type="button" onClick={onEditProfile} className="inline-flex items-center gap-2 rounded-lg border border-[#DDE0EF] px-4 py-2.5 text-sm font-semibold text-[#454CE5] hover:bg-[#F7F7FF]"><Pencil size={15} /> Edit profile</button><a href="/community" className="inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]"><Search size={15} /> Find partners</a></div>
      </div>

      {dashboardError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{dashboardError}</p>}
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4"><Metric title="Active swaps" value={dashboard?.stats?.activeExchanges ?? "—"} detail="in progress now" /><Metric title="Pending requests" value={(dashboard?.stats?.pendingReceived || 0) + (dashboard?.stats?.pendingSent || 0)} detail={`${dashboard?.stats?.pendingReceived || 0} received · ${dashboard?.stats?.pendingSent || 0} sent`} /><Metric title="Completed swaps" value={dashboard?.stats?.completedExchanges ?? "—"} detail="finished exchanges" /><Metric title="Trust score" value={dashboard?.stats?.trustScore ? `${dashboard.stats.trustScore.toFixed(1)} / 5` : "—"} detail={`${dashboard?.stats?.feedbackCount || 0} reviews`} /></div>

      {user?.memberStatus === "verified" && <section className="rounded-2xl border border-[#777CF0]/25 bg-gradient-to-br from-[#F5F5FF] to-white p-5 shadow-sm sm:p-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#454CE5]">Verified Member benefit</p><h2 className="mt-2 text-xl font-bold text-[#29264A]">Become a Pro Instructor</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-[#72758C]">Teach paid courses, build your audience, and earn 80% of successful course sales. SkillSwap keeps 20% to support the platform. Applying is optional, and your Verified Member status stays either way.</p><div className="mt-4 flex flex-wrap items-center gap-3"><span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#454CE5] ring-1 ring-[#454CE5]/15">Application status: {applicationStatus === "pending" ? "Pending review" : applicationStatus === "rejected" ? "Needs changes" : "Not applied"}</span>{applicationStatus !== "pending" && <button type="button" onClick={() => setShowApplication((open) => !open)} className="rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]">{showApplication ? "Close application" : applicationStatus === "rejected" ? "Update and reapply" : "Apply Now"}</button>}</div>{applicationMessage && <p role="status" className="mt-3 text-sm font-medium text-emerald-700">{applicationMessage}</p>}{applicationError && <p role="alert" className="mt-3 text-sm text-rose-700">{applicationError}</p>}{showApplication && <form onSubmit={submitApplication} className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-[#72758C] sm:col-span-2">Skills or subjects to teach<input name="teachingSkills" required defaultValue={skillsKnown.join(", ")} placeholder="Python, illustration" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label><label className="text-xs font-semibold text-[#72758C] sm:col-span-2">Teaching experience<textarea name="teachingExperience" required minLength={20} maxLength={5000} rows={3} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label><label className="text-xs font-semibold text-[#72758C] sm:col-span-2">Instructor introduction<textarea name="instructorBio" maxLength={2000} rows={2} className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label><label className="text-xs font-semibold text-[#72758C]">Portfolio URL<input name="portfolioUrl" type="url" required placeholder="https://..." className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label><label className="text-xs font-semibold text-[#72758C]">Sample lesson URL<input name="sampleLesson" type="url" required placeholder="https://..." className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label><label className="flex items-start gap-2 text-xs leading-5 text-[#5F6278] sm:col-span-2"><input name="commissionAgreement" type="checkbox" required className="mt-1 accent-[#454CE5]" />I agree that SkillSwap receives 20% of successful course sales, and I receive 80%.</label><button disabled={submittingApplication} className="w-fit rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9] disabled:opacity-60 sm:col-span-2">{submittingApplication ? "Submitting…" : "Submit application"}</button></form>}</section>}

      <div className="grid gap-3 xl:grid-cols-2">
        <Panel title="Upcoming sessions" icon={Handshake} action={<PanelLink href="/profile/call-logs">Sessions</PanelLink>}>{dashboard?.upcomingSessions?.length ? <div className="divide-y divide-[#ECEEF6]">{dashboard.upcomingSessions.slice(0, 4).map((session) => <p key={session._id} className="px-4 py-3 text-sm font-medium">{session.title || session.exchange?.skillOffered || session.course?.title || "Learning session"}<span className="mt-1 block text-xs text-[#72758C]">{new Date(session.scheduledAt || session.startsAt).toLocaleString()}</span></p>)}</div> : <Empty>No upcoming sessions.</Empty>}</Panel>
        <Panel title="Recent notifications" icon={Bell} action={<PanelLink href="/profile/notifications">All</PanelLink>}>{dashboard?.recentActivity?.length ? <div className="divide-y divide-[#ECEEF6]">{dashboard.recentActivity.slice(0, 4).map((item) => <p key={item._id} className="px-4 py-3 text-sm">{item.message}<span className="mt-1 block text-xs text-[#9295A8]">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}</span></p>)}</div> : <Empty>You’re all caught up.</Empty>}</Panel>
      </div>

      <div className="grid gap-2 xl:grid-cols-3">
        <Panel title="Recommended for you" icon={UsersRound} action={<PanelLink href="/profile/find-partner">Find partners</PanelLink>} className="xl:col-span-2"><div className="divide-y divide-[#ECEEF6]">
          {dashboard?.recommendedPeople?.length ? dashboard.recommendedPeople.map((person) => <div key={person.id} className="flex items-center justify-between gap-3 px-4 py-3"><div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-xs font-bold text-[#454CE5]">{person.name?.[0]?.toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#29264A]">{person.name}</p><p className="truncate text-xs text-[#72758C]">Teaches {(person.skillsOffered || []).slice(0, 3).join(", ") || "skills"}</p></div></div><a href="/profile/find-partner" className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#454CE5] px-3 py-2 text-xs font-semibold text-white hover:bg-[#373EC9]"><Send size={12} /> Request</a></div>) : <Empty>Add skills you want to learn to see relevant partners here.</Empty>}
        </div></Panel>
        <div className="grid gap-3"><Panel title="Account activity" icon={Star}><div className="p-4 text-sm text-[#72758C]">Completed swaps: <strong className="text-[#29264A]">{dashboard?.stats?.completedExchanges ?? 0}</strong><br />Reviews received: <strong className="text-[#29264A]">{dashboard?.stats?.feedbackCount ?? 0}</strong></div></Panel><p className="px-1 text-xs text-[#72758C]">Profile: {skillsKnown.length} skills taught · {skillsToLearn.length} skills to learn · {experience.length} experience · {portfolio.length} portfolio</p></div>
      </div>
    </section>
  );
}
