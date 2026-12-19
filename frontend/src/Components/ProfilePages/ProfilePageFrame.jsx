import { Link } from "react-router-dom";

export default function ProfilePageFrame({ title, description, icon: Icon, children }) {
  return (
    <section className="mx-auto max-w-7xl rounded-2xl border border-[#E3E5F2] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        {Icon && <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#454CE5]"><Icon size={21} /></span>}
        <div>
          <h1 className="text-xl font-bold text-[#29264A]">{title}</h1>
          {description && <p className="mt-1 text-sm text-[#72758C]">{description}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function EmptyProfileState({ children }) {
  return <p className="rounded-xl bg-[#F7F7FF] p-5 text-center text-sm text-[#72758C]">{children}</p>;
}

export function ProfileActionLink({ to, children }) {
  return <Link to={to} className="inline-flex rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]">{children}</Link>;
}
