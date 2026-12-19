import { useMemo, useState } from "react";
import { ArrowRight, MapPin, Search, Star, Users } from "lucide-react";
import Navbar from "../../shared/Navbar";
import Footer from "../../shared/Footer";

const people = [
  {
    name: "Ava Martinez",
    initials: "AM",
    location: "Portland, OR",
    teaches: ["UI / UX Design", "Figma"],
    learns: ["JavaScript", "Product strategy"],
    bio: "Designer who loves making digital products feel simple and human.",
    color: "bg-rose-100 text-rose-700",
    rating: "4.9",
  },
  {
    name: "Jordan Lee",
    initials: "JL",
    location: "Toronto, Canada",
    teaches: ["JavaScript", "React"],
    learns: ["Spanish", "Photography"],
    bio: "Frontend developer happy to help you get started with code, one project at a time.",
    color: "bg-indigo-100 text-indigo-700",
    rating: "5.0",
  },
  {
    name: "Mateo Cruz",
    initials: "MC",
    location: "Austin, TX",
    teaches: ["Spanish", "Guitar"],
    learns: ["UI / UX Design", "Cooking"],
    bio: "Language exchange enthusiast. Let's practice naturally and share a few playlists.",
    color: "bg-amber-100 text-amber-700",
    rating: "4.8",
  },
  {
    name: "Sam Kim",
    initials: "SK",
    location: "Seattle, WA",
    teaches: ["Photography", "Photo editing"],
    learns: ["Public speaking", "Japanese"],
    bio: "Amateur photographer who can help you get more from the camera you already own.",
    color: "bg-teal-100 text-teal-700",
    rating: "4.9",
  },
  {
    name: "Riley Patel",
    initials: "RP",
    location: "London, UK",
    teaches: ["Public speaking", "Writing"],
    learns: ["Figma", "Illustration"],
    bio: "I help people find their voice and feel more confident presenting their ideas.",
    color: "bg-violet-100 text-violet-700",
    rating: "4.7",
  },
  {
    name: "Noah Thompson",
    initials: "NT",
    location: "Melbourne, Australia",
    teaches: ["Creative writing", "Python"],
    learns: ["Spanish", "Guitar"],
    bio: "Writer and curious beginner coder. Always up for a thoughtful skill swap.",
    color: "bg-sky-100 text-sky-700",
    rating: "5.0",
  },
];

const topics = ["All people", "Design", "Technology", "Languages", "Creative"];
const matchesTopic = (person, topic) =>
  topic === "All people" ||
  person.teaches.some((skill) => {
    const value = skill.toLowerCase();
    if (topic === "Design")
      return value.includes("design") || value.includes("figma");
    if (topic === "Technology")
      return (
        value.includes("javascript") ||
        value.includes("react") ||
        value.includes("python")
      );
    if (topic === "Languages")
      return value.includes("spanish") || value.includes("japanese");
    if (topic === "Creative")
      return (
        value.includes("photo") ||
        value.includes("guitar") ||
        value.includes("writing") ||
        value.includes("illustration")
      );
    return value.includes("speaking");
  });

export default function FindPeople() {
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get("q") || "");
  const [topic, setTopic] = useState("All people");
  const results = useMemo(
    () =>
      people.filter((person) => {
        const searchable =
          `${person.name} ${person.location} ${person.teaches.join(" ")} ${person.learns.join(" ")} ${person.bio}`.toLowerCase();
        return (
          matchesTopic(person, topic) &&
          searchable.includes(query.trim().toLowerCase())
        );
      }),
    [query, topic],
  );

  return (
    <>
      <main className="min-h-screen bg-[#fafaff] px-4 pb-20 pt-10 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-7xl">
          <section className="relative overflow-hidden rounded-[2rem] bg-[#454CE5] px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[48px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-36 right-1/3 h-72 w-72 rounded-full bg-[#F4A35F]/20 blur-3xl" />
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/90">
                <Users size={14} /> A community that shares
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                Find your people.
                <br />
                <span className="text-[#F4A35F]">Grow together.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                Meet generous, curious people who can teach you something new
                and are excited to learn from you, too.
              </p>
            </div>
            <form
              className="relative z-10 mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
              onSubmit={(event) => event.preventDefault()}
              role="search"
            >
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Search className="shrink-0 text-[#454CE5]" size={20} />
                <span className="sr-only">Search people and skills</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, skill, or location"
                  className="w-full bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[#F4A35F] px-7 py-3 text-sm font-bold text-[#29264A] transition hover:bg-[#FFB77D]"
              >
                Find people
              </button>
            </form>
          </section>

          <section className="mt-12" aria-labelledby="people-title">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">
                  Good things start with a hello
                </p>
                <h2
                  id="people-title"
                  className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl"
                >
                  Meet the community
                </h2>
                <p className="mt-2 text-gray-500">
                  Browse members and find a skill exchange that feels right.
                </p>
              </div>
              <p className="text-sm text-gray-500">
                {results.length} {results.length === 1 ? "member" : "members"}
              </p>
            </div>

            <div
              className="mt-7 flex gap-2 overflow-x-auto pb-2"
              aria-label="Filter people by teaching topic"
            >
              {topics.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  aria-pressed={topic === item}
                  className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${topic === item ? "bg-[#454CE5] text-white shadow-md shadow-indigo-200" : "border border-gray-200 bg-white text-gray-600 hover:border-[#454CE5]/30 hover:text-[#454CE5]"}`}
                >
                  {item}
                </button>
              ))}
            </div>

            {results.length ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((person) => (
                  <article
                    key={person.name}
                    className="group flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#454CE5]/20 hover:shadow-xl"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold ${person.color}`}
                        >
                          {person.initials}
                        </span>
                        <div>
                          <h3 className="font-bold text-gray-900">
                            {person.name}
                          </h3>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                            <MapPin size={13} />
                            {person.location}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-700">
                        <Star size={13} fill="currentColor" />
                        {person.rating}
                      </span>
                    </div>
                    <p className="mt-5 min-h-12 text-sm leading-6 text-gray-500">
                      {person.bio}
                    </p>
                    <div className="mt-5 space-y-4 rounded-2xl bg-[#F7F7FF] p-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#454CE5]">
                          Can teach
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {person.teaches.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#C36B29]">
                          Wants to learn
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {person.learns.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <a
                      href="/signup"
                      className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-[#454CE5]/20 px-5 py-3 text-sm font-bold text-[#454CE5] transition hover:bg-[#454CE5] hover:text-white"
                    >
                      Connect with {person.name.split(" ")[0]}{" "}
                      <ArrowRight size={16} />
                    </a>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                <Search className="mx-auto text-gray-300" size={30} />
                <h3 className="mt-4 text-lg font-bold text-gray-800">
                  No members found
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try another search or choose a different topic.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setTopic("All people");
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
                Everyone has something to teach
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                Bring your skills to the community.
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Create your profile and meet your next learning partner.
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
