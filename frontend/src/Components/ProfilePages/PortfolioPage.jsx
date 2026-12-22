import { useState } from "react";
import { Check, FolderOpen, Pencil, Plus, Trash2, X } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

export default function PortfolioPage({ items = [], onChange = () => {} }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [draft, setDraft] = useState({ title: "", url: "" });

  function addItem(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanUrl = url.trim();
    if (!cleanTitle || !cleanUrl) return;
    onChange([...items, { title: cleanTitle, url: cleanUrl }]);
    setTitle("");
    setUrl("");
  }

  function startEdit(index, item) {
    setEditingIndex(index);
    setDraft({ title: item.title || "", url: item.url || "" });
  }

  function saveEdit(index) {
    if (!draft.title.trim() || !draft.url.trim()) return;
    onChange(items.map((item, itemIndex) => itemIndex === index ? { title: draft.title.trim(), url: draft.url.trim() } : item));
    setEditingIndex(null);
  }

  return <ProfilePageFrame title="Portfolio" description="Add and update projects and work you are proud to share." icon={FolderOpen}>
    <form onSubmit={addItem} className="mb-5 grid gap-3 rounded-xl bg-[#F7F7FF] p-4 sm:grid-cols-[1fr_1.5fr_auto]">
      <label className="text-xs font-semibold text-[#72758C]">Project title<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={80} placeholder="e.g. My design portfolio" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label>
      <label className="text-xs font-semibold text-[#72758C]">Project URL<input type="url" value={url} onChange={(event) => setUrl(event.target.value)} required placeholder="https://example.com" className="mt-1 w-full rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm text-[#29264A]" /></label>
      <button className="inline-flex items-center justify-center gap-2 self-end rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]"><Plus size={16} />Add</button>
    </form>
    {items.length ? <ul className="space-y-3">{items.map((item, index) => <li key={`${item.title}-${index}`} className="rounded-xl bg-[#F7F7FF] p-4">
      {editingIndex === index ? <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr_auto_auto]"><input aria-label="Project title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} maxLength={80} className="rounded-lg border border-[#DDE0EF] bg-white px-3 py-2 text-sm" /><input aria-label="Project URL" type="url" value={draft.url} onChange={(event) => setDraft({ ...draft, url: event.target.value })} className="rounded-lg border border-[#DDE0EF] bg-white px-3 py-2 text-sm" /><button type="button" onClick={() => saveEdit(index)} aria-label="Save portfolio item" className="rounded-lg bg-[#454CE5] px-3 py-2 text-white"><Check size={16} /></button><button type="button" onClick={() => setEditingIndex(null)} aria-label="Cancel edit" className="rounded-lg border border-[#DDE0EF] px-3 py-2 text-[#72758C]"><X size={16} /></button></div> : <div className="flex items-start justify-between gap-3"><a href={item.url} target="_blank" rel="noreferrer" className="break-all font-semibold text-[#454CE5] hover:underline">{item.title}</a><div className="flex shrink-0 gap-1"><button type="button" onClick={() => startEdit(index, item)} aria-label={`Edit ${item.title}`} className="rounded-lg p-2 text-[#454CE5] hover:bg-white"><Pencil size={16} /></button><button type="button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Delete ${item.title}`} className="rounded-lg p-2 text-rose-600 hover:bg-white"><Trash2 size={16} /></button></div></div>}
    </li>)}</ul> : <EmptyProfileState>No portfolio items yet. Use the form above to add a project.</EmptyProfileState>}
  </ProfilePageFrame>;
}
