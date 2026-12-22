import { useState } from "react";
import { BriefcaseBusiness, Pencil, Plus, Trash2, X, Check } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function ExperiencePage({ items = [], onChange = () => {} }) {
  const [role, setRole] = useState("");
  const [place, setPlace] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [draft, setDraft] = useState({ role: "", place: "" });

  function addExperience(event) {
    event.preventDefault();
    const cleanRole = role.trim();
    if (!cleanRole) return;
    onChange([...items, { role: cleanRole, place: place.trim() }]);
    setRole("");
    setPlace("");
  }

  function startEdit(index, item) {
    setEditingIndex(index);
    setDraft({ role: item.role || "", place: item.place || "" });
  }

  function saveEdit(index) {
    if (!draft.role.trim()) return;
    onChange(items.map((item, itemIndex) => itemIndex === index ? { role: draft.role.trim(), place: draft.place.trim() } : item));
    setEditingIndex(null);
  }

  return <ProfilePageFrame title="Experience" description="Add and update your work, volunteer, or other relevant experience." icon={BriefcaseBusiness}>
    <form onSubmit={addExperience} className="mb-5 grid gap-3 rounded-xl bg-[#F7F7FF] p-4 sm:grid-cols-[1fr_1fr_auto]">
      <label className="text-xs font-semibold text-[#72758C]">Role or experience<input value={role} onChange={(event) => setRole(event.target.value)} required maxLength={80} placeholder="e.g. Software Developer" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label>
      <label className="text-xs font-semibold text-[#72758C]">Organization<input value={place} onChange={(event) => setPlace(event.target.value)} maxLength={80} placeholder="Company or organization" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label>
      <button className="inline-flex items-center justify-center gap-2 self-end rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]"><Plus size={16} />Add</button>
    </form>
    {items.length ? <ul className="space-y-3">{items.map((item, index) => <li key={`${item.role}-${index}`} className="rounded-xl bg-[#F7F7FF] p-4">
      {editingIndex === index ? <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]"><input aria-label="Role or experience" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} maxLength={80} className="rounded-lg border border-[#DDE0EF] bg-white px-3 py-2 text-sm" /><input aria-label="Organization" value={draft.place} onChange={(event) => setDraft({ ...draft, place: event.target.value })} maxLength={80} className="rounded-lg border border-[#DDE0EF] bg-white px-3 py-2 text-sm" /><button type="button" onClick={() => saveEdit(index)} aria-label="Save experience" className="rounded-lg bg-[#454CE5] px-3 py-2 text-white"><Check size={16} /></button><button type="button" onClick={() => setEditingIndex(null)} aria-label="Cancel edit" className="rounded-lg border border-[#DDE0EF] px-3 py-2 text-[#72758C]"><X size={16} /></button></div> : <div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-[#29264A]">{item.role}</p>{item.place && <p className="mt-1 text-sm text-[#72758C]">{item.place}</p>}</div><div className="flex gap-1"><button type="button" onClick={() => startEdit(index, item)} aria-label={`Edit ${item.role}`} className="rounded-lg p-2 text-[#454CE5] hover:bg-white"><Pencil size={16} /></button><button type="button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Delete ${item.role}`} className="rounded-lg p-2 text-rose-600 hover:bg-white"><Trash2 size={16} /></button></div></div>}
    </li>)}</ul> : <EmptyProfileState>No experience added yet. Use the form above to add your details.</EmptyProfileState>}
  </ProfilePageFrame>;
}
