import {
  ArrowRight,
  BriefcaseBusiness,
  ChefHat,
  Code2,
  Compass,
  Dumbbell,
  Globe2,
  Music2,
  Palette,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import skillsImage from "../../../assets/Images/skills.jpg";

const skillCategories = [
  { title: "IT", description: "Programming, data and the tools behind modern software. Share a screen and work through real code together.", icon: Code2, skills: ["Python", "Web Development", "React", "Data Science", "Cybersecurity", "UI/UX Design", "Machine Learning", "DevOps", "Mobile Development"] },
  { title: "Arts", description: "Visual skills, from sketching to editing your own videos. Share your work and get specific feedback.", icon: Palette, skills: ["Graphic Design", "Drawing", "Photography", "Video Editing", "Animation", "Illustration"] },
  { title: "Music", description: "Instruments, voice and making your own tracks. Practice together and grow your sound.", icon: Music2, skills: ["Guitar", "Piano", "Singing", "Music Production", "Violin", "Drums"] },
  { title: "Languages", description: "Practice speaking with someone who already knows the language and teach them something in return.", icon: Globe2, skills: ["Spanish", "French", "Mandarin", "Arabic", "German", "Japanese"] },
  { title: "Cooking", description: "Recipes and techniques you can try in your own kitchen, in person or over a video call.", icon: ChefHat, skills: ["Baking", "Italian Cuisine", "Grilling", "Vegan Cooking", "Pastry", "Asian Cuisine"] },
  { title: "Sports", description: "Fitness, movement and games, taught by people who play them. Learn at your own pace.", icon: Dumbbell, skills: ["Yoga", "Football", "Swimming", "Tennis", "Martial Arts", "Cycling"] },
  { title: "Business", description: "Career skills that pay off at work, from pitching an idea to planning a project.", icon: BriefcaseBusiness, skills: ["Marketing", "Finance", "Public Speaking", "Project Management", "Entrepreneurship", "Sales"] },
  { title: "Other", description: "Writing, chess, gardening and the other things people love to share.", icon: Sparkles, skills: ["Writing", "Chess", "Gardening", "Meditation", "Volunteering"] },
];

export default function ExploreSkills() {
  return (
    <main className="overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <section className="relative mx-auto grid max-w-7xl items-center gap-10 overflow-hidden rounded-[2rem] bg-[#F5F5FF] px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-16">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border-[38px] border-[#777CF0]/10" />
        <div className="pointer-events-none absolute -bottom-24 left-[30%] h-56 w-56 rounded-full bg-[#D75C9A]/10 blur-3xl" />
        <div className="relative z-10">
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
        <div className="relative z-10 mx-auto w-full max-w-lg">
          <div className="absolute -left-4 -top-4 h-24 w-24 rounded-3xl bg-[#F4A35F] sm:-left-6 sm:-top-6" />
          <img
            src={skillsImage}
            alt="People sharing skills and learning together"
            className="relative block h-72 w-full rounded-3xl object-cover shadow-xl sm:h-[390px]"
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

      <section id="browse-skills" className="mx-auto max-w-7xl py-16 sm:py-20">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#454CE5]">Find your next skill</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Explore what you can learn</h2>
          <p className="mt-4 leading-7 text-gray-600">Browse popular skills by category and find someone ready to share what they know.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {skillCategories.map(({ title, description, icon: Icon, skills }) => (
            <article key={title} className="flex h-full flex-col rounded-2xl border border-[#454CE5]/15 bg-[#F5F5FF] p-5 transition hover:-translate-y-1 hover:border-[#777CF0]/50 hover:shadow-lg hover:shadow-[#454CE5]/10">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#454CE5]/15 bg-white text-[#454CE5]">
                <Icon size={19} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-gray-900">{title}</h3>
              <p className="mt-2 min-h-16 text-sm leading-5 text-gray-600">{description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="rounded-full border border-[#454CE5]/10 bg-white px-2.5 py-1 text-xs font-medium text-gray-700">{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-gray-600">
          Don&apos;t see your skill? <Link to="/signup" className="font-semibold text-[#454CE5] underline decoration-[#D75C9A] underline-offset-2 hover:text-[#D75C9A]">Sign up</Link> and share something new.
        </p>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-[#454CE5] px-7 py-10 text-white sm:flex-row sm:items-center sm:px-12 sm:py-12">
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
