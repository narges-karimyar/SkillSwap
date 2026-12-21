import {
  Heart,
  Search,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Video,
  BookOpen,
} from "lucide-react";
import { Link } from "react-router-dom";
import side from "../../../assets/Images/sesskaexchange.png";

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Tell the community a little about yourself, what you want to teach, and what you hope to learn.",
    icon: <Sparkles size={25} />,
    tone: "bg-[#EEF0FF] text-[#454CE5]",
  },
  {
    number: "02",
    title: "Offer and choose skills",
    description:
      "Add the skills you can teach and browse skills you would like to learn. Everyone has something valuable to share.",
    icon: <Search size={25} />,
    tone: "bg-[#FCEAF4] text-[#D75C9A]",
  },
  {
    number: "03",
    title: "Connect with a match",
    description:
      "Find someone with complementary goals, reach out, and agree on what you would like to exchange.",
    icon: <Heart size={25} />,
    tone: "bg-[#E8F7F4] text-[#199B83]",
  },
];

const waysToLearn = [
  {
    title: "Messages",
    text: "Ask questions and keep in touch between sessions.",
    icon: <MessageCircle size={22} />,
  },
  {
    title: "Live sessions",
    text: "Practice together in a meeting at a time that works for both of you.",
    icon: <Video size={22} />,
  },
  {
    title: "Shared resources",
    text: "Swap notes, links, exercises, and other helpful materials.",
    icon: <BookOpen size={22} />,
  },
];

export default function HowItWorks() {
  return (
    <main className="px-4 py-12 sm:px-8 sm:py-20">
      <section className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 px-5 sm:px-8 lg:px-12 py-12">
        {/* Text */}
        <div className="w-full lg:w-1/2 p-2">
          <p className="text-[#F4A35F] font-bold">How It Works</p>

          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight">
            From sign-up to your first swap in five steps
          </h1>

          <p className="mt-5 text-sm sm:text-base text-gray-600 leading-relaxed">
            A skill swap is simple: you teach something, you learn something,
            and nobody pays. Here's exactly how it works on SkillSwap.
          </p>
        </div>

        {/* Image */}
        <div className="w-full overflow-hidden rounded-3xl lg:w-1/2">
          <img
            src={side}
            alt="How SkillSwap works"
            className="block h-72 w-full object-cover sm:h-96 lg:h-[250px]"
          />
        </div>
      </section>
      <section className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#F5F5FF] px-6 py-16 sm:px-12 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#454CE5]/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#454CE5]">
            <span className="h-2 w-2 rounded-full bg-[#D75C9A]" /> The process.
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
            {" "}
            Five steps to a skill swap
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
            SkillSwap brings people together to teach and learn from one
            another. Get started in three simple steps.
          </p>
        </div>

        <div className="mt-14  grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="rounded-3xl border  border-gray-100 bg-white p-7 shadow-sm sm:p-9"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${step.tone}`}
                >
                  {step.icon}
                </span>
                <span className="text-5xl font-black tracking-tighter text-gray-100">
                  {step.number}
                </span>
              </div>
              <h2 className="mt-8 text-xl font-bold text-gray-900">
                {step.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl py-16 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">
            Make it yours
          </p>
          <h2 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">
            Choose how you learn together
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            Every exchange is different. Pick the format that fits your goals
            and schedule.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {waysToLearn.map((way) => (
            <article
              key={way.title}
              className="flex gap-4 rounded-2xl border border-gray-100 p-6"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#454CE5]">
                {way.icon}
              </span>
              <div>
                <h3 className="font-bold text-gray-900">{way.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {way.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#454CE5] px-7 py-10 text-white sm:flex-row sm:items-center sm:px-12">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Ready to make your first exchange?
          </h2>
          <p className="mt-2 text-white/75">
            Find a skill and start learning together.
          </p>
        </div>
        <Link
          to="/ExploreSkills"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F4A35F] px-6 py-3 font-semibold text-[#29264A] transition hover:bg-[#FFB77D]"
        >
          Explore skills <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}
