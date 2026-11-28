import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full pt-16 pb-6">
      {/* Main Footer */}
      <div className="relative w-full overflow-hidden bg-[#454CE5] px-6 py-10 text-white sm:px-10 sm:py-16">
        {/* Decorative circles */}
        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[45px] border-[#777CF0]/40" />
        <div className="absolute bottom-[-100px] right-[30%] h-56 w-56 rounded-full bg-[#D75C9A] opacity-90" />

        <div className="relative z-10 mx-auto max-w-7xl">
          {/* Call to action */}
          <div className="mb-16 max-w-2xl">
            <span className="mb-6 inline-block rounded-full bg-white/15 px-4 py-2 text-sm">
              Let&apos;s grow together
            </span>

            <h2 className="text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              Your next skill
              <br />
              starts with a hello.
            </h2>

            <p className="mt-5 max-w-md text-base text-white/75 sm:text-lg">
              Share what you know, discover something new, and build meaningful
              connections in your SkillSwap.
            </p>

            <a
              href="/signup"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#F4A35F] px-6 py-4 font-semibold text-[#29264A] transition-all duration-300 hover:gap-5 hover:bg-[#FFB77D]"
            >
              Join the community
              <ArrowUpRight size={20} />
            </a>
          </div>

          {/* Footer links */}
          <div className="border-t border-white/20 pt-10">
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {/* Brand */}
              <div className="lg:col-span-2">
                <a href="/" className="text-3xl font-bold tracking-tight">
                  SkillSwap<span className="text-[#F4A35F]">.</span>
                </a>

                <p className="mt-4 max-w-xs leading-relaxed text-white/65">
                  A little exchange can make a big difference. Let&apos;s make
                  our neighborhoods stronger, together.
                </p>

                <div className="mt-7 flex gap-5 text-sm text-white/75">
                  <a href="#" className="transition hover:text-white">
                    Instagram
                  </a>
                  <a href="#" className="transition hover:text-white">
                    LinkedIn
                  </a>
                  <a href="#" className="transition hover:text-white">
                    Twitter
                  </a>
                </div>
              </div>

              {/* Explore */}
              <div>
                <h3 className="mb-5 text-lg font-semibold">Explore</h3>
                <ul className="space-y-4 text-white/70">
                  <li>
                    <a href="/discover" className="transition hover:text-white">
                      Discover skills
                    </a>
                  </li>
                  <li>
                    <a
                      href="/community"
                      className="transition hover:text-white"
                    >
                      Community
                    </a>
                  </li>
                  <li>
                    <a
                      href="/how-it-works"
                      className="transition hover:text-white"
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <a href="/about" className="transition hover:text-white">
                      About us
                    </a>
                  </li>
                </ul>
              </div>

              {/* Support */}
              <div>
                <h3 className="mb-5 text-lg font-semibold">Support</h3>
                <ul className="space-y-4 text-white/70">
                  <li>
                    <a href="/help" className="transition hover:text-white">
                      Help center
                    </a>
                  </li>
                  <li>
                    <a href="/contact" className="transition hover:text-white">
                      Contact us
                    </a>
                  </li>
                  <li>
                    <a href="/privacy" className="transition hover:text-white">
                      Privacy policy
                    </a>
                  </li>
                  <li>
                    <a href="/terms" className="transition hover:text-white">
                      Terms of service
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 pt-7 text-sm text-[#77736D] sm:flex-row sm:px-10">
        <p>© 2026 SkillSwap. All rights reserved.</p>
        <p>Made for better communities.</p>
      </div>
    </footer>
  );
}
