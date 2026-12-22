import { useState, useEffect } from "react";
import logo from "../../assets/Images/logo.png";
import { Menu, X, UserRound, LogOut, ChevronDown } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profileImage, setProfileImage] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();

  const links = [
    { name: "Home", href: "/" },
    { name: "How It Works", href: "/how-it-works" },
    { name: "Skills", href: "/ExploreSkills" },
  ];

  useEffect(() => {
    const checkUser = () => {
      const token =
        localStorage.getItem("skillswapToken") ||
        sessionStorage.getItem("skillswapToken");
      const savedUser =
        localStorage.getItem("skillswapUser") ||
        sessionStorage.getItem("skillswapUser") ||
        localStorage.getItem("user");

      try {
        const parsedUser = token && savedUser ? JSON.parse(savedUser) : null;
        setUser(parsedUser);
        const userKey = parsedUser?.id || parsedUser?.email || parsedUser?.name || "guest";
        setProfileImage(parsedUser ? (localStorage.getItem(`skillswapProfileImage:${userKey}`) || parsedUser.profileImage || "") : "");
      } catch {
        setUser(null);
        setProfileImage("");
      }
    };

    checkUser();
    window.addEventListener("storage", checkUser);
    window.addEventListener("skillswap-auth-changed", checkUser);

    return () => {
      window.removeEventListener("storage", checkUser);
      window.removeEventListener("skillswap-auth-changed", checkUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("skillswapToken");
    localStorage.removeItem("skillswapUser");
    sessionStorage.removeItem("skillswapToken");
    sessionStorage.removeItem("skillswapUser");
    localStorage.removeItem("user");
    setUser(null);
    setProfileOpen(false);
    setIsOpen(false);
    navigate("/");
  };

  return (
    <nav className="bg-[#454CE5] px-6 sm:px-10 py-5 relative z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/">
          <span className="flex">
            <img src={logo} alt="logo" className="h-[50px] w-[55px]" />{" "}
            <h1 className="text-2xl font-bold tracking-tight text-white mt-3">
              {" "}
              SkillSwap
              <span className="text-[#F4A35F]">.</span>
            </h1>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-9">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="text-sm font-medium text-white/75 hover:text-[#F4A35F] transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-6 relative">
          {!user ? (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-white hover:text-[#F4A35F]"
              >
                Log in
              </Link>

              <Link
                to="/signup"
                className="bg-[#F4A35F] text-[#29264A] px-6 py-3 rounded-full font-semibold text-sm hover:bg-[#FFB77D]"
              >
                Join us
              </Link>
            </>
          ) : (
            <div className="relative flex items-center gap-2">
              <Link
                to="/profile"
                aria-label="Open your profile"
                title="Profile"
                className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-white text-[#454CE5] transition hover:ring-2 hover:ring-[#F4A35F]"
              >
                {profileImage ? <img src={profileImage} alt={`${user.name || "Your"} profile`} className="h-full w-full object-cover" /> : <UserRound size={23} />}
              </Link>
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-label="Open account menu"
                aria-expanded={profileOpen}
                className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <ChevronDown size={17} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 w-48 bg-white rounded-xl shadow-xl p-3 text-gray-700">
                  <p className="px-3 py-2 font-semibold">
                    {user.name || user.email}
                  </p>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-3 py-2 text-red-500 hover:bg-gray-50 rounded-lg"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden text-white p-2"
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X size={27} /> : <Menu size={27} />}
        </button>
      </div>

      {isOpen && (
        <div className="lg:hidden mt-6 p-5 rounded-3xl bg-[#373EC9] shadow-xl">
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-[#F4A35F] py-3 px-3"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="border-t border-white/20 mt-4 pt-4 flex flex-col gap-4">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-white px-3"
                >
                  Log in
                </Link>

                <Link
                  to="/signup"
                  onClick={() => setIsOpen(false)}
                  className="bg-[#F4A35F] text-[#29264A] text-center py-3 rounded-full font-semibold"
                >
                  Join us
                </Link>
              </>
            ) : (
              <>
                <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 text-white"><span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-white/15">{profileImage ? <img src={profileImage} alt="" className="h-full w-full object-cover" /> : <UserRound size={20} />}</span><span>{user.name || user.email}</span></Link>
                <button
                  onClick={handleLogout}
                  className="text-white flex items-center gap-2 px-3 py-3"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
