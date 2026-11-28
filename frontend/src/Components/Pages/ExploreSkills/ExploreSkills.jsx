import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  Languages,
  Palette,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import Navbar from "../../shared/Navbar";
import Footer from "../../shared/Footer";

const skills = [
  {
    name: "UI / UX Design",
    category: "Design",
    level: "Intermediate",
    exchange: "JavaScript",
    description:
      "Learn to turn ideas into clear, polished interfaces and thoughtful user journeys.",
    icon: Palette,
    color: "bg-rose-50 text-rose-600",
    initials: "AM",
    person: "Ava M.",
    rating: "4.9",
  },
  {
    name: "JavaScript",
    category: "Technology",
    level: "Beginner friendly",
    exchange: "Spanish",
    description:
      "Build a strong foundation in JavaScript with small, practical projects.",
    icon: Code2,
    color: "bg-indigo-50 text-indigo-600",
    initials: "JL",
    person: "Jordan L.",
    rating: "5.0",
  },
  {
    name: "Conversational Spanish",
    category: "Languages",
    level: "All levels",
    exchange: "Photography",
    description:
      "Practice everyday Spanish in relaxed conversations at your own pace.",
    icon: Languages,
    color: "bg-amber-50 text-amber-600",
    initials: "MC",
    person: "Mateo C.",
    rating: "4.8",
  },
  {
    name: "Photography",
    category: "Creative",
    level: "Beginner friendly",
    exchange: "Public speaking",
    description:
      "Get comfortable with your camera, composition, and natural light.",
    icon: Compass,
    color: "bg-teal-50 text-teal-600",
    initials: "SK",
    person: "Sam K.",
    rating: "4.9",
  },
  {
    name: "Public Speaking",
    category: "Personal growth",
    level: "All levels",
    exchange: "UI / UX Design",
    description:
      "Practice speaking with confidence and make your ideas easy to follow.",
    icon: Users,
    color: "bg-violet-50 text-violet-600",
    initials: "RP",
    person: "Riley P.",
    rating: "4.7",
  },
  {
    name: "Creative Writing",
    category: "Creative",
    level: "Intermediate",
    exchange: "Python",
    description:
      "Find your voice, shape a story, and build a writing habit that sticks.",
    icon: BookOpen,
    color: "bg-sky-50 text-sky-600",
    initials: "NT",
    person: "Noah T.",
    rating: "5.0",
  },
];

const categories = [
  "All skills",
  "Technology",
  "Design",
  "Languages",
  "Creative",
];

export default function ExploreSkills() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All skills");
  const filteredSkills = useMemo(
    () =>
      skills.filter((skill) => {
        const matchesCategory =
          category === "All skills" || skill.category === category;
        const searchable =
          `${skill.name} ${skill.category} ${skill.description} ${skill.exchange}`.toLowerCase();
        return (
          matchesCategory && searchable.includes(query.trim().toLowerCase())
        );
      }),
    [category, query],
  );

  return (
    <>
      <main className="min-h-screen bg-[#fafaff] px-4 pb-20 pt-10 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-7xl mt-10">
          <section className="relative overflow-hidden rounded-[2rem] bg-[#454CE5] px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[48px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-36 right-1/3 h-72 w-72 rounded-full bg-[#F4A35F]/20 blur-3xl" />
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/90">
                <Sparkles size={14} /> Find your next skill
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                Learn something new.
                <br />
                <span className="text-[#F4A35F]">Teach what you know.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                Meet people who want to trade knowledge, practice together, and
                grow one skill at a time.
              </p>
            </div>
            <form
              className="relative z-10 mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
              onSubmit={(event) => event.preventDefault()}
              role="search"
            >
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Search className="shrink-0 text-[#454CE5]" size={20} />
                <span className="sr-only">Search skills</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try “design”, “Spanish”, or “coding”"
                  className="w-full bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[#F4A35F] px-7 py-3 text-sm font-bold text-[#29264A] transition hover:bg-[#FFB77D]"
              >
                Search skills
              </button>
            </form>
          </section>

          <section className="mt-12" aria-labelledby="skills-title">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">
                  The community knows
                </p>
                <h2
                  id="skills-title"
                  className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl"
                >
                  Explore skills
                </h2>
                <p className="mt-2 text-gray-500">
                  Find a skill to learn and a person to learn it with.
                </p>
              </div>
              <p className="text-sm text-gray-500">
                {filteredSkills.length}{" "}
                {filteredSkills.length === 1 ? "skill" : "skills"} to explore
              </p>
            </div>

            <div
              className="mt-7 flex gap-2 overflow-x-auto pb-2"
              aria-label="Filter by category"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${category === item ? "bg-[#454CE5] text-white shadow-md shadow-indigo-200" : "border border-gray-200 bg-white text-gray-600 hover:border-[#454CE5]/30 hover:text-[#454CE5]"}`}
                >
                  {item}
                </button>
              ))}
            </div>

            {filteredSkills.length ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSkills.map((skill) => {
                  const Icon = skill.icon;
                  return (
                    <article
                      key={skill.name}
                      className="group flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#454CE5]/20 hover:shadow-xl"
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${skill.color}`}
                        >
                          <Icon size={22} />
                        </span>
                        <span className="rounded-full bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-500">
                          {skill.level}
                        </span>
                      </div>
                      <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-[#454CE5]">
                        {skill.category}
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-gray-900">
                        {skill.name}
                      </h3>
                      <p className="mt-3 min-h-14 text-sm leading-6 text-gray-500">
                        {skill.description}
                      </p>
                      <div className="mt-5 rounded-2xl bg-[#F7F7FF] px-4 py-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Hoping to learn
                        </p>
                        <p className="mt-1 text-sm font-semibold text-gray-700">
                          {skill.exchange}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCEAD9] text-xs font-bold text-[#9D5720]">
                            {skill.initials}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {skill.person}
                            </p>
                            <p className="text-xs text-gray-400">
                              ★ {skill.rating} community rating
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`View ${skill.name} skill`}
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#454CE5]/5 text-[#454CE5] transition group-hover:bg-[#454CE5] group-hover:text-white"
                        >
                          <ArrowRight size={18} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                <Search className="mx-auto text-gray-300" size={30} />
                <h3 className="mt-4 text-lg font-bold text-gray-800">
                  No skills found
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try another search or choose a different category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("All skills");
                  }}
                  className="mt-5 text-sm font-bold text-[#454CE5] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <section className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#FFF4EA] p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#C36B29]">
                Have something to share?
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                Your next exchange starts with you.
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Add your skills and find someone who can help you grow.
              </p>
            </div>
            <a
              href="/signup"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#454CE5] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#373EC9]"
            >
              Join SkillSwap <ArrowRight size={17} />
            </a>
          </section>
        </div>
      </main>
    </>
  );
}
