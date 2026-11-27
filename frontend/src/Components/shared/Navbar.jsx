import { useState } from "react";
import { Menu, X } from "lucide-react";
import logo from "../../assets/Images/logo.png";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { name: " Home", href: "/discover" },
    { name: "ExploreSkills", href: "/how-it-works" },
    { name: "FindPeople.", href: "/community" },
  ];

  return (
    <nav className="bg-[#454CE5] px-6 sm:px-10 py-5 relative z-50 ">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="text-2xl font-bold tracking-tight text-white">
          SkillSwap<span className="text-[#F4A35F]">.</span>
        </a>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-9">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-white/75 hover:text-[#F4A35F] transition-colors"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-6">
          <a
            href="/login"
            className="text-sm font-semibold text-white hover:text-[#F4A35F] transition"
          >
            Log in
          </a>

          <a
            href="/signup"
            className="bg-[#F4A35F] text-[#29264A] px-6 py-3 rounded-full font-semibold text-sm hover:bg-[#FFB77D] transition-all"
          >
            Join us
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden text-white p-2 hover:text-[#F4A35F] transition"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={27} /> : <Menu size={27} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden mt-6 p-5 rounded-3xl bg-[#373EC9] shadow-xl">
          {/* Mobile Links */}
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-[#F4A35F] py-3 px-3 transition"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Mobile Actions */}
          <div className="border-t border-white/20 mt-4 pt-4 flex flex-col gap-4">
            <a
              href="/login"
              onClick={() => setIsOpen(false)}
              className="text-white px-3 hover:text-[#F4A35F] transition"
            >
              Log in
            </a>

            <a
              href="/signup"
              onClick={() => setIsOpen(false)}
              className="bg-[#F4A35F] text-[#29264A] text-center py-3 rounded-full font-semibold hover:bg-[#FFB77D] transition"
            >
              Join us
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
