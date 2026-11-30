import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3, Star, X } from "lucide-react";
import { exchanges } from "../../../data/exchanges";

export default function ExchangeDetails() {
  const { id } = useParams();
  const exchange = exchanges.find((item) => item.id === id);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [offeredSkill, setOfferedSkill] = useState("");
  const [message, setMessage] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [requestSent, setRequestSent] = useState(false);

  if (!exchange) {
    return (
      <main className="min-h-[60vh] bg-[#fafaff] px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold text-gray-900">Exchange not found</h1>
          <p className="mt-3 text-gray-500">This exchange may have been removed or the link may be incorrect.</p>
          <Link to="/ExploreSkills" className="mt-6 inline-flex items-center gap-2 font-bold text-[#454CE5] hover:underline"><ArrowLeft size={17} /> Back to Explore Skills</Link>
        </div>
      </main>
    );
  }

  const Icon = exchange.icon;

  function submitRequest(event) {
    event.preventDefault();
    if (!offeredSkill.trim() || requestSent) return;
    // Mock a successful local request. A backend can persist and deliver it later.
    setRequestSent(true);
  }

  return (
    <main className="min-h-screen bg-[#fafaff] px-4 pb-20 pt-10 sm:px-8 sm:pt-14">
      <div className="mx-auto mt-8 max-w-5xl">
        <Link to="/ExploreSkills" className="inline-flex items-center gap-2 text-sm font-semibold text-[#454CE5] hover:underline"><ArrowLeft size={17} /> Back to Explore Skills</Link>
        <section className="mt-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#454CE5]">Exchange overview</p>
              <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">{exchange.name}</h1>
              <p className="mt-3 max-w-2xl leading-7 text-gray-600">{exchange.description}</p>
            </div>
            <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${exchange.color}`}><Icon size={26} /></span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F7F7FF] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Can teach</p>
              <p className="mt-2 text-lg font-bold text-gray-900">{exchange.name}</p>
              <p className="mt-1 text-sm text-gray-500">Level: {exchange.teachingLevel}</p>
            </div>
            <div className="rounded-2xl bg-[#FFF4EA] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Would like to learn</p>
              <p className="mt-2 text-lg font-bold text-gray-900">{exchange.learningSkill}</p>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.8fr]">
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#454CE5]">Person information</p>
            <div className="mt-5 flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FCEAD9] text-base font-bold text-[#9D5720]">{exchange.initials}</span>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{exchange.person}</h2>
                <p className="text-sm text-gray-500">SkillSwap member</p>
              </div>
            </div>
            <p className="mt-5 leading-7 text-gray-600">{exchange.description}</p>
            {exchange.rating && <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700"><Star size={16} fill="currentColor" /> {exchange.rating} community rating</p>}
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#454CE5]">Exchange details</p>
            {exchange.topics?.length ? <div className="mt-5"><h2 className="font-bold text-gray-900">Learning topics</h2><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-600">{exchange.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul></div> : <p className="mt-5 text-sm leading-6 text-gray-500">Topics can be discussed when you connect with {exchange.person}.</p>}
            {(exchange.availability || exchange.sessionDuration) && <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 text-sm text-gray-600">{exchange.availability && <p className="flex items-center gap-2"><CalendarDays size={17} className="text-[#454CE5]" />{exchange.availability}</p>}{exchange.sessionDuration && <p className="flex items-center gap-2"><Clock3 size={17} className="text-[#454CE5]" />{exchange.sessionDuration}</p>}</div>}
            <button type="button" onClick={() => { setIsRequestOpen(true); setRequestSent(false); }} className="mt-7 w-full rounded-full bg-[#454CE5] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#373EC9]">Send Exchange Request</button>
          </section>
        </div>
      </div>

      {isRequestOpen && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-950/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !requestSent) setIsRequestOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="request-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4"><div><h2 id="request-title" className="text-2xl font-extrabold text-gray-900">Send exchange request</h2><p className="mt-1 text-sm text-gray-500">Introduce yourself and suggest a skill trade.</p></div><button type="button" onClick={() => setIsRequestOpen(false)} aria-label="Close request form" className="rounded-full p-2 text-gray-500 hover:bg-gray-100"><X size={20} /></button></div>
          {requestSent ? <div className="mt-6 rounded-2xl bg-green-50 p-5 text-green-800"><p className="font-bold">Request sent!</p><p className="mt-1 text-sm">Your exchange request to {exchange.person} is saved locally for this demo.</p><button type="button" onClick={() => setIsRequestOpen(false)} className="mt-4 font-bold underline">Done</button></div> : <form onSubmit={submitRequest} className="mt-6 space-y-4">
            <div className="rounded-2xl bg-[#F7F7FF] p-4 text-sm"><p><span className="font-semibold text-gray-500">You’ll learn:</span> <span className="font-bold text-gray-900">{exchange.name}</span></p><p className="mt-2"><span className="font-semibold text-gray-500">You’ll teach:</span> <span className="font-bold text-gray-900">{offeredSkill || "Choose your skill below"}</span></p></div>
            <label className="block text-sm font-semibold text-gray-700">Skill you can teach<input required value={offeredSkill} onChange={(event) => setOfferedSkill(event.target.value)} placeholder="e.g. Web development" className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-[#454CE5]" /></label>
            <label className="block text-sm font-semibold text-gray-700">Short message<textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={3} placeholder="Tell them why you’d like to exchange skills" className="mt-2 w-full resize-y rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-[#454CE5]" /></label>
            <label className="block text-sm font-semibold text-gray-700">Proposed meeting time <span className="font-normal text-gray-400">(optional)</span><input type="datetime-local" value={meetingTime} onChange={(event) => setMeetingTime(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-[#454CE5]" /></label>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setIsRequestOpen(false)} className="rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button><button type="submit" disabled={!offeredSkill.trim()} className="rounded-full bg-[#454CE5] px-5 py-3 text-sm font-bold text-white hover:bg-[#373EC9] disabled:cursor-not-allowed disabled:opacity-50">Send Request</button></div>
          </form>}
        </section>
      </div>}
    </main>
  );
}
