import React from "react";
import image from "../../../assets/Images/hero.png";
import second from "../../../assets/Images/secondsectiom.png";
import TypingAnimation from "../../UI/TypingAnimation";
import SkillCatalog from "../../UI/SkillCatalog";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import {
  Mic,
  Computer,
  BookOpen,
  Sparkle,
  ExternalLink,
  Heart,
} from "lucide-react";
import { Link } from "react-router-dom";
export default function Home() {
  return (
    <>
      <main className="px-4 sm:px-8 mt-8">
        {/* first section */}
        <section
          className="relative w-full min-h-[600px] rounded-3xl overflow-hidden bg-cover bg-center flex items-center justify-center"
          style={{ backgroundImage: `url(${image})` }}
        >
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/40"></div>

          {/* Content */}
          <div className="relative z-10 text-center text-white px-6 max-w-4xl">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight">
              <TypingAnimation
                text="Exchange Skills, Empower Growth"
                speed={80}
              />
            </h1>

            <p className="text-sm sm:text-base mt-6 max-w-2xl mx-auto leading-relaxed text-white/85">
              Join thousands of learners and creators exchanging knowledge,
              discovering passions, and growing together in a vibrant global
              community.
            </p>

            <Link to="/signup">
              {" "}
              <button className="mt-8 bg-[#434CE8] hover:bg-[#8F97E3] text-white px-8 py-4 rounded-full transition duration-300">
                Join Us →
              </button>
            </Link>
          </div>
        </section>
        {/* second sction */}
        <section
          id="about"
          aria-labelledby="about-title"
          className="mt-16 grid overflow-hidden rounded-3xl bg-[#c2a1a25f] shadow-sm md:mt-24 md:grid-cols-2"
        >
          <div className="relative min-h-72 md:min-h-[520px]">
            <img
              src={second}
              alt="SkillSwap community members sharing what they know"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 md:px-12 lg:px-16 lg:py-16">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#434CE8]">
              About us
            </p>
            <h2
              id="about-title"
              className="mb-6 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl lg:text-5xl"
            >
              Knowledge grows when it&apos;s shared.
            </h2>
            <p className="text-base leading-7 text-gray-700 sm:text-lg sm:leading-8">
              SkillSwap is a community where everyone can be both a learner and
              a teacher. Meet people who can help you build a new skill, while
              sharing your own experience in return. From practicing English to
              learning JavaScript, find a learning partner and grow together.
            </p>

            <div className="mt-8 grid gap-5 border-t border-[#E5DAD7] pt-6 sm:grid-cols-2">
              <div>
                <h3 className="font-semibold text-gray-900">Learn together</h3>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Find people whose skills and goals complement yours.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Exchange freely</h3>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Share knowledge through collaboration, not payments.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Third section: How it works */}
        <section
          id="how-it-works"
          className="relative mx-auto max-w-6xl overflow-hidden px-5 py-20 sm:px-8 sm:py-28"
        >
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full border-[35px] border-[#777CF0]/15" />

          <div className="pointer-events-none absolute right-[35%] top-[45%] h-32 w-32 rounded-full bg-[#454CE5]/5 blur-2xl" />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#454CE5]/20 bg-[#454CE5]/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#454CE5]">
              <span className="h-2 w-2 rounded-full bg-[#D75C9A]" />
              Getting started
            </span>

            <h2 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              Learning together,
              <span className="block bg-gradient-to-r from-[#454CE5] to-[#D75C9A] bg-clip-text text-transparent">
                made simple.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-gray-500 sm:text-lg">
              Three simple steps are all it takes to turn your knowledge into
              someone else's opportunity.
            </p>
          </div>

          <div className="relative z-10 mt-16 grid gap-6 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Create your profile",
                description:
                  "Join the community and introduce yourself. Let others know who you are and what you're passionate about.",
                icon: <Sparkle size={24} />,
                color: "bg-[#EEF0FF] text-[#454CE5]",
              },
              {
                number: "02",
                title: "Share your skills",
                description:
                  "Add the skills you can teach and the things you would love to learn. Every skill has value.",
                icon: <ExternalLink size={24} />,
                color: "bg-[#FCEAF4] text-[#D75C9A]",
              },
              {
                number: "03",
                title: "Find your match",
                description:
                  "Discover people with matching goals, send an exchange request, and start learning together.",
                icon: <Heart size={24} />,
                color: "bg-[#E8F7F4] text-[#199B83]",
              },
            ].map((step) => (
              <article
                key={step.number}
                className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#454CE5]/20 hover:shadow-xl sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold ${step.color}`}
                  >
                    {step.icon}
                  </span>

                  <span className="text-5xl font-black tracking-tighter text-gray-100 transition-colors duration-300 group-hover:text-[#454CE5]/20">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-9 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
                  {step.description}
                </p>

                <div className="mt-8 h-1 w-12 rounded-full bg-gradient-to-r from-[#454CE5] to-[#D75C9A] transition-all duration-300 group-hover:w-full" />
              </article>
            ))}
          </div>
        </section>

        {/* Fourth section: Ways to connect */}
        <section
          id="ways-to-connect"
          className="  shadow-[0px_1px_4px_rgba(0,0,0,0.16)] relative mx-auto mb-16 max-w-6xl overflow-hidden rounded-[2rem]  px-6 py-20  sm:px-10 sm:py-24 lg:px-16"
        >
          {/* Decorative circles - same style as footer */}
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[45px] border-[#777CF0]/40" />
          <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-[#D75C9A]/10 blur-3xl" />
          <div className="pointer-events-none absolute left-30 top-76 h-52 w-52 rounded-full border-[45px] border-[#C2A1A2]/40" />
          <div className="pointer-events-none absolute right-30 top-120 h-20 w-20 rounded-full border-[45px] border-[#E75741]/40" />

          <div className="pointer-events-none absolute left-8 top-18 h-32 w-32 rounded-full bg-[#777CF0]/40" />
          <div className="pointer-events-none absolute -bottom-28 right-[30%] h-56 w-56 rounded-full bg-[#D75C9A] opacity-90" />
          <div className="pointer-events-none absolute right-81 top-18 h-12 w-12 rounded-full bg-[#8F97E3]/40" />
          <div className="pointer-events-none absolute -left-24 top-1/3 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-black">
              <span className="h-2 w-2 rounded-full bg-[#F4A35F]" />
              Learn your way
            </span>

            <h2 className="mt-6 text-4xl font-extrabold tracking-tight text-black sm:text-5xl">
              Connect beyond
              <span className="block text-[#F4A35F]">the classroom.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-black sm:text-lg">
              Great learning doesn't happen in just one way. Choose how you and
              your learning partner share knowledge.
            </p>
          </div>

          <div className="relative z-10 mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Voice messages",
                description:
                  "Exchange voice notes, practice speaking, explain ideas, and share feedback anytime.",
                icon: <Mic size={24} />,
                tag: "Flexible learning",
              },
              {
                title: "Online meetings",
                description:
                  "Meet face to face for live lessons, meaningful conversations, and interactive practice.",
                icon: <Computer size={24} />,
                tag: "Learn together",
              },
              {
                title: "Learning materials",
                description:
                  "Share helpful notes, links, exercises, and resources to keep learning moving forward.",
                icon: <BookOpen size={24} />,
                tag: "Share knowledge",
              },
            ].map((item) => (
              <article
                key={item.title}
                className="group rounded-3xl border border-white/20 bg-white/10 p-7 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-white/50 hover:bg-white/15 hover:shadow-2xl sm:p-8"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-3xl transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
                    {item.icon}
                  </span>

                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-black">
                    {item.tag}
                  </span>
                </div>

                <h3 className="mt-10 text-xl font-bold text-black">
                  {item.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-black sm:text-base">
                  {item.description}
                </p>

                <Link to="/ExploreSkills">
                  <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-[#F4A35F]">
                    <span>Learn together</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-2">
                      →
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
        {/* 6 section: */}
        <section>
          <SkillCatalog />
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
      </main>
    </>
  );
}
