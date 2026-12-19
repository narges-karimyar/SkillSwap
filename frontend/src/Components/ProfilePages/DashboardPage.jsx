import { Bell, Check, Clock3, ExternalLink, Handshake, Pencil, Search, Send, Star, UsersRound } from "lucide-react";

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
  return (
    <section className="mx-auto max-w-[1500px] space-y-4 text-[#29264A]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3E5F2] bg-white px-5 py-5 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <label className="relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#EEF0FF] text-lg font-bold text-[#454CE5]" title="Change profile photo">
            {profileImage ? <img src={profileImage} alt="Profile" className="h-full w-full object-cover" /> : user?.name?.[0] || "?"}
            <input type="file" accept="image/*" aria-label="Upload profile image" className="absolute inset-0 cursor-pointer opacity-0" onChange={onImageChange} />
          </label>
          <div className="min-w-0"><h1 className="text-xl font-bold text-[#29264A]">Welcome back, {user?.name || "there"}</h1><p className="mt-1 text-sm text-[#72758C]">Find a partner whose skills fit yours and send your first request.</p><div className="mt-2 flex flex-wrap gap-2">{skillsKnown.slice(0, 3).map((skill) => <span key={`teach-${skill}`} className="rounded-md bg-[#E8F7F4] px-2.5 py-1 text-xs font-medium text-[#168A76]">Teaches {skill}</span>)}{skillsToLearn.slice(0, 3).map((skill) => <span key={`learn-${skill}`} className="rounded-md bg-[#EEF0FF] px-2.5 py-1 text-xs font-medium text-[#454CE5]">Learning {skill}</span>)}</div></div>
        </div>
        <div className="flex shrink-0 gap-2"><button type="button" onClick={onEditProfile} className="inline-flex items-center gap-2 rounded-lg border border-[#DDE0EF] px-4 py-2.5 text-sm font-semibold text-[#454CE5] hover:bg-[#F7F7FF]"><Pencil size={15} /> Edit profile</button><a href="/community" className="inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]"><Search size={15} /> Find partners</a></div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4"><Metric title="Active swaps" value="0" detail="in progress now" /><Metric title="Pending requests" value="0" detail="0 to review · 0 sent" /><Metric title="Completed swaps" value="0" detail="finished exchanges" /><Metric title="Trust score" value="—" detail="no reviews yet" /></div>

      <div className="grid gap-3 xl:grid-cols-2">
        <Panel title="Active swaps" icon={Handshake} action={<PanelLink href="/profile/matches">All swaps</PanelLink>}><Empty>No swaps in progress. Accept a request or send one to get started.</Empty></Panel>
        <Panel title="Pending requests" icon={Clock3} action={<PanelLink href="/profile/swap-requests">Manage</PanelLink>}><Empty>No pending requests.</Empty></Panel>
        <Panel title="Completed swaps" icon={Check} action={<PanelLink href="/profile/reviews">Reviews</PanelLink>}><Empty>Completed swaps show up here, ready for you to review your partner.</Empty></Panel>
        <Panel title="Recent notifications" icon={Bell} action={<PanelLink href="/profile/notifications">All</PanelLink>}><Empty>You’re all caught up.</Empty></Panel>
      </div>

      <div className="grid gap-2 xl:grid-cols-3">
        <Panel title="Recommended for you" icon={UsersRound} action={<PanelLink href="/community">All matches</PanelLink>} className="xl:col-span-2"><div className="divide-y divide-[#ECEEF6]">
          {skillsToLearn.length ? skillsToLearn.map((skill) => <div key={skill} className="flex items-center justify-between gap-3 px-4 py-3"><div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-xs font-bold text-[#454CE5]">{skill[0]?.toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#29264A]">{skill} partner</p><p className="text-xs text-[#72758C]">Can teach {skill} · SkillSwap community</p></div></div><a href="/community" className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#454CE5] px-3 py-2 text-xs font-semibold text-white hover:bg-[#373EC9]"><Send size={12} /> Request</a></div>) : <Empty>Add skills you want to learn to see relevant partners here.</Empty>}
        </div></Panel>
        <div className="grid gap-3"><Panel title="Swap activity" icon={Star}><Empty>Your swaps will be charted here once you start one.</Empty></Panel><Panel title="Top members" icon={UsersRound}><Empty>Member rankings will appear after reviews.</Empty></Panel><p className="px-1 text-xs text-[#72758C]">Profile: {skillsKnown.length} skills taught · {skillsToLearn.length} skills to learn · {experience.length} experience · {portfolio.length} portfolio</p></div>
      </div>
    </section>
  );
}
