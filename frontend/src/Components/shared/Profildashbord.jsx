import React from "react";

export default function ProfileDashboard() {
  const skills = [
    { name: "UI/UX Design", level: "Advanced", color: "#434CE8" },
    { name: "React Development", level: "Intermediate", color: "#D54D96" },
    { name: "Photography", level: "Beginner", color: "#E75741" },
  ];

  const activities = [
    {
      title: "Completed a skill exchange",
      detail: "UI Design with Sarah",
      date: "Today",
      color: "#434CE8",
    },
    {
      title: "Added a new skill",
      detail: "React Development",
      date: "Yesterday",
      color: "#D54D96",
    },
    {
      title: "Received a new review",
      detail: "From Michael Anderson",
      date: "2 days ago",
      color: "#E75741",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFE] text-[#0D0B0B] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#0D0B0B] text-white md:min-h-screen p-6 flex flex-col">
        <a href="/" className="text-2xl font-bold tracking-tight mb-12">
          SkillSwap<span className="text-[#D54D96]">.</span>
        </a>

        <p className="text-xs text-white/40 uppercase tracking-widest mb-5">
          Workspace
        </p>

        <nav className="space-y-2">
          {[
            "Overview",
            "My Profile",
            "My Skills",
            "Messages",
            "Skill Exchanges",
            "Reviews",
            "Settings",
          ].map((item, index) => (
            <a
              key={item}
              href="#"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                index === 1
                  ? "bg-[#434CE8] text-white"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg">
                {["⌂", "◉", "✳", "✉", "⇄", "☆", "⚙"][index]}
              </span>
              {item}
            </a>
          ))}
        </nav>

        <div className="mt-auto pt-10 hidden md:block">
          <div className="bg-[#534248] rounded-2xl p-5">
            <span className="text-[#FDFDFE]/60 text-xs">YOUR COMMUNITY</span>
            <h3 className="text-lg font-semibold mt-2">Learn something new.</h3>
            <p className="text-white/60 text-xs mt-2 leading-relaxed">
              Share your skills and connect with people around you.
            </p>
            <a
              href="/discover"
              className="block text-center mt-5 bg-[#D54D96] rounded-xl py-3 text-sm font-semibold hover:bg-[#E75741] transition"
            >
              Explore skills →
            </a>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-12">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">
          <div>
            <p className="text-sm text-[#C2A1A2]">Dashboard / My Profile</p>
            <h1 className="text-3xl sm:text-4xl font-semibold mt-2">
              My Profile
            </h1>
            <p className="text-[#534248]/70 mt-2 text-sm">
              Manage your profile and showcase your skills.
            </p>
          </div>

          <button className="bg-[#434CE8] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#8F97E3] transition">
            Edit Profile ↗
          </button>
        </header>

        {/* Profile Hero */}
        <section className="relative overflow-hidden rounded-[28px] bg-[#8F97E3] p-7 sm:p-10 mb-8">
          <div className="absolute w-64 h-64 rounded-full border-[35px] border-white/10 -right-16 -top-24" />
          <div className="absolute w-40 h-40 rounded-full bg-[#D54D96]/30 -right-10 bottom-[-80px]" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-7">
            <div className="w-28 h-28 rounded-[28px] bg-[#FDFDFE] border-4 border-white/50 flex items-center justify-center text-4xl font-bold text-[#434CE8]">
              JD
            </div>

            <div className="flex-1">
              <span className="inline-block bg-white/25 text-white text-xs px-3 py-1.5 rounded-full mb-3">
                ✳ Active member
              </span>

              <h2 className="text-3xl sm:text-4xl font-bold text-white">
                John Doe
              </h2>

              <p className="text-white/80 mt-2">
                UI/UX Designer & Creative Thinker
              </p>

              <p className="text-white/70 text-sm mt-3">
                ♧ Kabul, Afghanistan · Joined October 2026
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-white/70 text-sm">Profile completion</p>
              <p className="text-4xl font-bold text-white mt-1">85%</p>
              <div className="w-36 h-2 bg-white/30 rounded-full mt-3 overflow-hidden">
                <div className="h-full w-[85%] bg-white rounded-full" />
              </div>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            {
              number: "12",
              label: "Skills shared",
              color: "#E8E9FC",
              accent: "#434CE8",
            },
            {
              number: "08",
              label: "Exchanges",
              color: "#F9E4F0",
              accent: "#D54D96",
            },
            {
              number: "24",
              label: "Connections",
              color: "#FBE6E1",
              accent: "#E75741",
            },
            {
              number: "4.9",
              label: "Rating",
              color: "#F0E8E8",
              accent: "#534248",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl p-5 sm:p-6"
              style={{ backgroundColor: stat.color }}
            >
              <p
                className="text-3xl sm:text-4xl font-bold"
                style={{ color: stat.accent }}
              >
                {stat.number}
              </p>
              <p className="text-sm text-[#534248] mt-2">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <section className="bg-white border border-[#C2A1A2]/30 rounded-2xl p-6 sm:p-8">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-xl font-semibold">About me</h3>
                <button className="text-[#434CE8] text-sm">Edit ↗</button>
              </div>

              <p className="text-[#534248] leading-7 text-sm sm:text-base">
                I'm a creative designer who loves learning new things, sharing
                knowledge, and connecting with people. I believe everyone has
                something valuable to teach.
              </p>

              <div className="flex flex-wrap gap-2 mt-6">
                {["Creative", "Curious", "Problem Solver", "Team Player"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="bg-[#E8E9FC] text-[#434CE8] px-4 py-2 rounded-full text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </section>

            {/* Skills */}
            <section className="bg-white border border-[#C2A1A2]/30 rounded-2xl p-6 sm:p-8">
              <div className="flex justify-between items-center mb-7">
                <h3 className="text-xl font-semibold">My skills</h3>
                <a href="#" className="text-[#434CE8] text-sm">
                  View all →
                </a>
              </div>

              <div className="space-y-7">
                {skills.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex justify-between gap-3 mb-3">
                      <span className="font-medium text-sm">{skill.name}</span>
                      <span className="text-xs text-[#534248]/60">
                        {skill.level}
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-[#F0E8E8] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width:
                            skill.level === "Advanced"
                              ? "90%"
                              : skill.level === "Intermediate"
                                ? "65%"
                                : "35%",
                          backgroundColor: skill.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button className="w-full mt-8 border border-dashed border-[#8F97E3] text-[#434CE8] py-3 rounded-xl text-sm hover:bg-[#E8E9FC] transition">
                + Add a new skill
              </button>
            </section>

            {/* Activity */}
            <section className="bg-white border border-[#C2A1A2]/30 rounded-2xl p-6 sm:p-8">
              <h3 className="text-xl font-semibold mb-7">Recent activity</h3>

              <div className="space-y-7">
                {activities.map((activity) => (
                  <div key={activity.title} className="flex gap-4">
                    <div
                      className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: activity.color }}
                    />

                    <div className="flex-1">
                      <h4 className="text-sm font-semibold">
                        {activity.title}
                      </h4>
                      <p className="text-sm text-[#534248]/65 mt-1">
                        {activity.detail}
                      </p>
                    </div>

                    <span className="text-xs text-[#C2A1A2] shrink-0">
                      {activity.date}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Content */}
          <div className="space-y-8">
            {/* Profile Info */}
            <section className="bg-white border border-[#C2A1A2]/30 rounded-2xl p-6">
              <h3 className="text-xl font-semibold mb-6">
                Personal information
              </h3>

              <div className="space-y-5 text-sm">
                {[
                  ["Email", "john@example.com"],
                  ["Location", "Kabul, Afghanistan"],
                  ["Member since", "October 2026"],
                  ["Languages", "English, Dari"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[#C2A1A2] text-xs mb-1">{label}</p>
                    <p className="text-[#534248] font-medium break-words">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Community Card */}
            <section className="bg-[#534248] text-white rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute w-32 h-32 rounded-full border-[20px] border-white/10 -right-10 -top-10" />

              <div className="relative z-10">
                <span className="text-[#C2A1A2] text-xs uppercase tracking-widest">
                  Keep growing
                </span>

                <h3 className="text-2xl font-semibold mt-4 leading-snug">
                  Your next skill is waiting for you.
                </h3>

                <p className="text-white/60 text-sm mt-3 leading-relaxed">
                  Discover people who can teach you something new.
                </p>

                <a
                  href="/discover"
                  className="inline-block bg-[#D54D96] hover:bg-[#E75741] px-5 py-3 rounded-xl text-sm font-semibold mt-6 transition"
                >
                  Discover skills →
                </a>
              </div>
            </section>

            {/* Reviews */}
            <section className="bg-[#F9E4F0] rounded-2xl p-6">
              <p className="text-sm text-[#534248]/70">Community feedback</p>

              <div className="flex items-center gap-3 mt-4">
                <span className="text-4xl font-bold text-[#D54D96]">4.9</span>
                <div>
                  <p className="text-[#D54D96]">★★★★★</p>
                  <p className="text-xs text-[#534248]/60 mt-1">
                    Based on 18 reviews
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#534248] mt-5 leading-relaxed">
                "John is incredibly helpful and makes learning enjoyable!"
              </p>
            </section>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-[#C2A1A2]/30 mt-12 pt-7 flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#534248]/60">
          <p>© 2026 SkillSwap. All rights reserved.</p>
          <p>Learn together. Grow together.</p>
        </footer>
      </main>
    </div>
  );
}
