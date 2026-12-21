import {
  ArrowRight,
  BookOpen,
  Camera,
  BriefcaseBusiness,
  ChefHat,
  Code2,
  Compass,
  Dumbbell,
  Languages,
  Music2,
  Palette,
  Sparkles,
  WandSparkles,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import skillsImage from "../../../assets/Images/skills.jpg";

const categories = [
  { name: "Technology", description: "Programming, data, and the tools behind the digital world. Pair up to build projects and solve real problems.", icon: Code2, tags: ["Python", "Web development", "React", "Data science", "Cybersecurity", "UI/UX design", "Machine learning", "Mobile apps"], tone: "bg-[#EEF0FF] text-[#454CE5]" },
  { name: "Arts & design", description: "Visual skills from sketching to editing. Share your work, get thoughtful feedback, and keep creating.", icon: Palette, tags: ["Graphic design", "Drawing", "Photography", "Video editing", "Animation", "Illustration"], tone: "bg-[#FCEAF4] text-[#D75C9A]" },
  { name: "Music", description: "Explore instruments, voice, and making your own tracks with a fellow music lover.", icon: Music2, tags: ["Guitar", "Piano", "Singing", "Music production", "Violin", "Drums"], tone: "bg-[#FFF3E8] text-[#C36B29]" },
  { name: "Languages", description: "Practise speaking with someone who knows the language and wants to learn something from you.", icon: Languages, tags: ["Spanish", "French", "Mandarin", "Arabic", "German", "Japanese"], tone: "bg-[#E8F7F4] text-[#199B83]" },
  { name: "Cooking", description: "Trade recipes and techniques you can try in your own kitchen, in person or on a video call.", icon: ChefHat, tags: ["Baking", "Italian cuisine", "Grilling", "Vegan cooking", "Pastry", "Asian cuisine"], tone: "bg-[#FFF3E8] text-[#C36B29]" },
  { name: "Sports & fitness", description: "Learn movement and games from people who play them. Practise together and keep each other motivated.", icon: Dumbbell, tags: ["Yoga", "Football", "Swimming", "Tennis", "Martial arts", "Cycling"], tone: "bg-[#E8F7F4] text-[#199B83]" },
  { name: "Business", description: "Build career skills, from pitching an idea to planning a project or growing a business.", icon: BriefcaseBusiness, tags: ["Marketing", "Finance", "Public speaking", "Project management", "Entrepreneurship", "Sales"], tone: "bg-[#EEF0FF] text-[#454CE5]" },
  { name: "Everyday interests", description: "There is always something new to try, from writing and chess to gardening and meditation.", icon: WandSparkles, tags: ["Writing", "Chess", "Gardening", "Meditation", "Volunteering", "Book clubs"], tone: "bg-[#FCEAF4] text-[#D75C9A]" },
];

export default function ExploreSkills() {
  return (
    <main className="overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <section className="relative mx-auto flex max-w-7xl flex-col items-center gap-10 overflow-hidden rounded-[2rem] bg-[#F5F5FF] px-6 py-12 sm:px-10 sm:py-16 lg:flex-row lg:px-16">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border-[38px] border-[#777CF0]/10" />
        <div className="pointer-events-none absolute -bottom-24 left-[30%] h-56 w-56 rounded-full bg-[#D75C9A]/10 blur-3xl" />
        <div className="relative z-10 w-full lg:w-[52%]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#454CE5]/15 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#454CE5]">
            <Sparkles size={15} className="text-[#D75C9A]" /> A world of skills
            to share
          </span>
          <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Learn something{" "}
            <span className="bg-gradient-to-r from-[#454CE5] to-[#D75C9A] bg-clip-text text-transparent">
              new.
            </span>{" "}
            Teach what you love.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
            Find your next skill and meet someone ready to share it. On
            SkillSwap, curiosity is the only thing you need to bring.
          </p>
          <a
            href="#browse-skills"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#454CE5] px-6 py-3.5 font-semibold text-white shadow-lg shadow-[#454CE5]/20 transition hover:-translate-y-0.5 hover:bg-[#373EC9]"
          >
            Browse skills <ArrowRight size={18} />
          </a>
          <div className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-sm text-gray-600">
            <span>
              <strong className="text-gray-900">100%</strong> free to exchange
            </span>
            <span>
              <strong className="text-gray-900">Learn</strong> at your own pace
            </span>
          </div>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-lg lg:w-[48%]">
          <div className="absolute -left-4 -top-4 h-24 w-24 rounded-3xl bg-[#F4A35F] sm:-left-6 sm:-top-6" />
          <img
            src={skillsImage}
            alt="People sharing skills and learning together"
            className="relative h-72 w-full rounded-[1.6rem] object-cover shadow-xl sm:h-[390px]"
          />
          <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-lg sm:left-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F7F4] text-[#199B83]">
              <Compass size={21} />
            </span>
            <div>
              <p className="text-sm font-bold text-gray-900">
                Your next skill awaits
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Start exploring today
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="browse-skills" className="mx-auto max-w-7xl scroll-mt-8 py-16 sm:py-20">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">Find your next thing</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Explore skills to learn</h2>
          <p className="mt-4 leading-7 text-gray-600">Browse a few popular areas and find something you would love to learn or teach.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map(({ name, description, icon: Icon, tags, tone }) => (
            <article key={name} className="group rounded-3xl border border-[#E8E8F2] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#454CE5]/25 hover:shadow-lg sm:p-6">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}><Icon size={21} /></span>
              <h3 className="mt-4 text-lg font-bold text-gray-900">{name}</h3>
              <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-gray-600">{description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag) => <span key={tag} className="rounded-full border border-[#E6E7F2] bg-[#F7F7FF] px-2.5 py-1 text-xs font-medium text-gray-600">{tag}</span>)}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-gray-500">Don&apos;t see your skill? <Link to="/signup" className="font-bold text-[#454CE5] hover:text-[#D75C9A]">Sign up</Link> and share what you know.</p>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-[#29264A] px-7 py-10 text-white sm:flex-row sm:items-center sm:px-12 sm:py-12">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#F4A35F]">
            Knowledge goes both ways
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Have a skill to share?
          </h2>
          <p className="mt-2 text-white/70">
            Meet a learning partner and grow together.
          </p>
        </div>
        <Link
          to="/signup"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F4A35F] px-6 py-3.5 font-bold text-[#29264A] transition hover:bg-[#FFB77D]"
        >
          Join the community <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}
