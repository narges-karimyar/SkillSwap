import { motion } from "framer-motion";
import {
  Code2,
  Languages,
  Palette,
  Brain,
  Camera,
  Mic,
  Atom,
  PenTool,
  Database,
  Monitor,
  Music,
  Video,
  FileCode2,
} from "lucide-react";

const skills = [
  { name: "JavaScript", icon: Code2 },
  { name: "English", icon: Languages },
  { name: "UI / UX Design", icon: Palette },
  { name: "Python", icon: Brain },
  { name: "Photography", icon: Camera },
  { name: "Public Speaking", icon: Mic },
  { name: "React", icon: Atom },
  { name: "Graphic Design", icon: PenTool },
  { name: "Database", icon: Database },
  { name: "Web Design", icon: Monitor },
  { name: "Music", icon: Music },
  { name: "Spanish", icon: Languages },
  { name: "Video Editing", icon: Video },
  { name: "HTML", icon: Code2 },
  { name: "CSS", icon: FileCode2 },
];

const firstRow = [...skills.slice(0, 6), ...skills.slice(0, 6)];
const secondRow = [...skills.slice(6), ...skills.slice(6)];

function SkillRow({ items, reverse = false }) {
  return (
    <div className="relative overflow-hidden">
      <motion.div
        className="flex w-max gap-3"
        animate={{
          x: reverse ? ["-50%", "0%"] : ["0%", "-50%"],
        }}
        transition={{
          duration: 35,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        {items.map((skill, index) => {
          const Icon = skill.icon;

          return (
            <motion.div
              key={`${skill.name}-${index}`}
              whileHover={{ y: -4, scale: 1.04 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 20,
              }}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm hover:shadow-md"
            >
              <Icon size={17} strokeWidth={1.8} className="text-[#454CE5]" />

              <span className="whitespace-nowrap text-sm font-medium text-gray-700">
                {skill.name}
              </span>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

export default function SkillCatalog() {
  return (
    <section className="overflow-hidden py-20   shadow-[0px_1px_4px_rgba(0,0,0,0.16)] relative mx-auto mb-16 max-w-6xl overflow-hidden rounded-[2rem]  px-6 py-20  sm:px-10 sm:py-24 lg:px-16">
      <div className="mb-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#454CE5]/20 bg-[#454CE5]/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#454CE5]">
          <span className="h-2 w-2 rounded-full bg-[#D75C9A]" />
          from coding to Public Speaking.
        </span>
        <h2 className="text-4xl font-bold text-gray-900 mt-9">
          Explore{" "}
          <span className="text-[#454CE5]">
            Skills skills across 8 categories
          </span>
        </h2>

        <p className="mt-3 text-gray-500">
          Pick something to learn, offer something you know, and look for the
          person with the opposite list.
        </p>
      </div>

      <div className="relative space-y-4">
        {/* Left and right fade */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r  to-transparent md:w-32" />

        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l  to-transparent md:w-32" />

        {/* First row */}
        <SkillRow items={firstRow} />

        {/* Second row */}
        <SkillRow items={secondRow} reverse />
      </div>
    </section>
  );
}
