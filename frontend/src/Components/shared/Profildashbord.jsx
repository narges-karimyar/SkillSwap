import { useEffect, useRef, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import DashboardPage from "../ProfilePages/DashboardPage";
import MyMatchesPage from "../ProfilePages/MyMatchesPage";
import FindPartnerPage from "../ProfilePages/FindPartnerPage";
import SwapRequestsPage from "../ProfilePages/SwapRequestsPage";
import MessagesPage from "../ProfilePages/MessagesPage";
import CallLogsPage from "../ProfilePages/CallLogsPage";
import SkillCatalogPage from "../ProfilePages/SkillCatalogPage";
import ExperiencePage from "../ProfilePages/ExperiencePage";
import PortfolioPage from "../ProfilePages/PortfolioPage";
import NotificationsPage from "../ProfilePages/NotificationsPage";
import ReviewsPage from "../ProfilePages/ReviewsPage";
import SettingsPage from "../ProfilePages/SettingsPage";
import { apiRequest, getAuthToken } from "../../api/client";
import {
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Camera,
  Check,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Repeat2,
  Search,
  Settings,
  Star,
  UsersRound,
  X,
} from "lucide-react";

const navigationItems = [
  { label: "Dashboard", href: "/profile", icon: LayoutDashboard },
  { label: "My Matches", href: "/profile/matches", icon: UsersRound },
  { label: "Find Partner", href: "/profile/find-partner", icon: Search },
  { label: "Swap Requests", href: "/profile/swap-requests", icon: Repeat2 },
  { label: "Messages", href: "/profile/messages", icon: MessageCircle },
  { label: "Call Logs", href: "/profile/call-logs", icon: Phone },
  { label: "Skill Catalog", href: "/profile/skill-catalog", icon: BookOpen },
  { label: "Experience", href: "/profile/experience", icon: BriefcaseBusiness },
  { label: "Portfolio", href: "/profile/portfolio", icon: FolderOpen },
  { label: "Notifications", href: "/profile/notifications", icon: Bell },
  { label: "Reviews", href: "/profile/reviews", icon: Star },
  { label: "Settings", href: "/profile/settings", icon: Settings },
];

export default function ProfileDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profileImage, setProfileImage] = useState("");
  const [imageLoadedFor, setImageLoadedFor] = useState(null);
  const [skillsKnown, setSkillsKnown] = useState([]);
  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [knownInput, setKnownInput] = useState("");
  const [learnInput, setLearnInput] = useState("");
  const [editingKnown, setEditingKnown] = useState(false);
  const [editingToLearn, setEditingToLearn] = useState(false);
  const [experience, setExperience] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [experienceRole, setExperienceRole] = useState("");
  const [experiencePlace, setExperiencePlace] = useState("");
  const [portfolioTitle, setPortfolioTitle] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [editingExperience, setEditingExperience] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [skillsLoadedFor, setSkillsLoadedFor] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const profileEditSnapshot = useRef(null);
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";
  const activeItem = navigationItems.find((item) => item.href === currentPath) || navigationItems[0];

  function handleLogout() {
    localStorage.removeItem("skillswapToken");
    localStorage.removeItem("skillswapUser");
    sessionStorage.removeItem("skillswapToken");
    sessionStorage.removeItem("skillswapUser");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("skillswap-auth-changed"));
    navigate("/");
  }

  useEffect(() => {
    function loadProfile() {
      const savedUser =
        localStorage.getItem("skillswapUser") ||
        sessionStorage.getItem("skillswapUser");
      try { setUser(savedUser ? JSON.parse(savedUser) : null); } catch { setUser(null); }
      if (getAuthToken()) apiRequest("/api/users/me").then(({ user: freshUser }) => {
        setUser(freshUser);
        const storage = localStorage.getItem("skillswapToken") ? localStorage : sessionStorage;
        storage.setItem("skillswapUser", JSON.stringify(freshUser));
      }).catch(() => {});
    }

    loadProfile();
    window.addEventListener("skillswap-auth-changed", loadProfile);
    return () =>
      window.removeEventListener("skillswap-auth-changed", loadProfile);
  }, []);

  const userKey = user?.id || user?.email || user?.name || "guest";

  useEffect(() => {
    let active = true;
    const loadRemoteProfile = async () => {
      if (getAuthToken()) {
        try {
          const { user: remoteUser } = await apiRequest("/api/users/me");
          if (!active) return;
          setSkillsKnown(remoteUser.skillsOffered || []);
          setSkillsToLearn(remoteUser.skillsWanted || []);
          setExperience(remoteUser.experience || []);
          setPortfolio(remoteUser.portfolio || []);
          if (remoteUser.profileImage) setProfileImage(remoteUser.profileImage);
          setSkillsLoadedFor(userKey);
          return;
        } catch {
          // Keep a locally saved copy available while the API is unreachable.
        }
      }
      try {
        const savedSkills = JSON.parse(localStorage.getItem(`skillswapProfileSkills:${userKey}`) || "{}");
        if (!active) return;
        setSkillsKnown(Array.isArray(savedSkills.known) ? savedSkills.known : []);
        setSkillsToLearn(Array.isArray(savedSkills.toLearn) ? savedSkills.toLearn : []);
        setExperience(Array.isArray(savedSkills.experience) ? savedSkills.experience : []);
        setPortfolio(Array.isArray(savedSkills.portfolio) ? savedSkills.portfolio : []);
      } catch {
        if (active) { setSkillsKnown([]); setSkillsToLearn([]); setExperience([]); setPortfolio([]); }
      }
      if (active) setSkillsLoadedFor(userKey);
    };
    loadRemoteProfile();
    return () => { active = false; };
  }, [userKey]);

  /* local cache is retained for offline display; the API owns signed-in profiles. */
  useEffect(() => {
    if (skillsLoadedFor !== userKey) return;
    localStorage.setItem(
      `skillswapProfileSkills:${userKey}`,
      JSON.stringify({ known: skillsKnown, toLearn: skillsToLearn, experience, portfolio }),
    );
    if (getAuthToken()) apiRequest("/api/users/me", { method: "PATCH", body: JSON.stringify({ skillsOffered: skillsKnown, skillsWanted: skillsToLearn, experience, portfolio }) }).catch(() => {});
  }, [skillsKnown, skillsToLearn, experience, portfolio, skillsLoadedFor, userKey]);

  useEffect(() => {
    try {
      setProfileImage(localStorage.getItem(`skillswapProfileImage:${userKey}`) || "");
    } catch {
      setProfileImage("");
    }
    setImageLoadedFor(userKey);
  }, [userKey]);

  useEffect(() => {
    if (imageLoadedFor !== userKey) return;
    try {
      if (profileImage) localStorage.setItem(`skillswapProfileImage:${userKey}`, profileImage);
      else localStorage.removeItem(`skillswapProfileImage:${userKey}`);
    } catch {
      // Keep the current image in memory if it is too large for local browser storage.
    }
    window.dispatchEvent(new Event("skillswap-auth-changed"));
    if (getAuthToken()) apiRequest("/api/users/me", { method: "PATCH", body: JSON.stringify({ profileImage }) }).then(({ user: savedUser }) => {
      setUser(savedUser);
      const storage = localStorage.getItem("skillswapToken") ? localStorage : sessionStorage;
      storage.setItem("skillswapUser", JSON.stringify(savedUser));
      window.dispatchEvent(new Event("skillswap-auth-changed"));
    }).catch(() => {});
  }, [profileImage, imageLoadedFor, userKey]);

  function addSkill(event, value, setValue, skills, setSkills) {
    event.preventDefault();
    const skill = value.trim();
    if (!skill) return;
    setSkills((current) => current.some((item) => item.toLowerCase() === skill.toLowerCase()) ? current : [...current, skill]);
    setValue("");
  }

  function removeSkill(skill, skills, setSkills) {
    setSkills((current) => current.filter((item) => item !== skill));
  }

  function toggleSkill(skill, setSkills) {
    setSkills((current) => current.some((item) => item.toLowerCase() === skill.toLowerCase())
      ? current.filter((item) => item.toLowerCase() !== skill.toLowerCase())
      : [...current, skill]);
  }

  function addExperience(event) {
    event.preventDefault();
    const role = experienceRole.trim();
    const place = experiencePlace.trim();
    if (!role) return;
    setExperience([...experience, { role, place }]);
    setExperienceRole("");
    setExperiencePlace("");
  }

  function addPortfolioItem(event) {
    event.preventDefault();
    const title = portfolioTitle.trim();
    const url = portfolioUrl.trim();
    if (!title || !url) return;
    setPortfolio([...portfolio, { title, url }]);
    setPortfolioTitle("");
    setPortfolioUrl("");
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => setProfileImage(reader.result);
    reader.readAsDataURL(file);
  }

  function saveUserProfile(updates) {
    const apiUpdates = { ...updates };
    if (Object.hasOwn(apiUpdates, "role")) {
      apiUpdates.profession = apiUpdates.role;
      delete apiUpdates.role;
    }
    if (getAuthToken()) apiRequest("/api/users/me", { method: "PATCH", body: JSON.stringify(apiUpdates) }).then(({ user: savedUser }) => {
      setUser(savedUser);
      const storage = localStorage.getItem("skillswapToken") ? localStorage : sessionStorage;
      storage.setItem("skillswapUser", JSON.stringify(savedUser));
    }).catch((error) => window.alert(error.message));
    const nextUser = { ...user, ...apiUpdates };
    setUser(nextUser);
    const storage = localStorage.getItem("skillswapUser") ? localStorage : sessionStorage;
    storage.setItem("skillswapUser", JSON.stringify(nextUser));
    window.dispatchEvent(new Event("skillswap-auth-changed"));
  }

  function startProfileEditing() {
    profileEditSnapshot.current = { user, profileImage, skillsKnown, skillsToLearn, experience, portfolio };
    setEditingProfile(true);
  }

  function cancelProfileEditing() {
    const snapshot = profileEditSnapshot.current;
    if (snapshot) {
      setUser(snapshot.user);
      setProfileImage(snapshot.profileImage);
      setSkillsKnown(snapshot.skillsKnown);
      setSkillsToLearn(snapshot.skillsToLearn);
      setExperience(snapshot.experience);
      setPortfolio(snapshot.portfolio);
      profileEditSnapshot.current = null;
    }
    setEditingKnown(false);
    setEditingToLearn(false);
    setEditingExperience(false);
    setEditingPortfolio(false);
    setEditingProfile(false);
  }

  return (
    <div className="flex min-h-screen bg-[#F7F7FF] text-[#29264A]">
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col overflow-hidden border-r border-[#E3E5F2] bg-white p-5 text-[#29264A] shadow-2xl sm:p-6">
            <div className="mb-8 flex items-center justify-between">
                <a
                href="/"
                className="text-2xl font-bold tracking-tight"
                onClick={() => setMobileNavOpen(false)}
              >
                SkillSwap<span className="text-[#454CE5">.</span>
              </a>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-2 text-[#72758C] hover:bg-[#F7F7FF] hover:text-[#29264A]"
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            <p className="mb-4 text-xs uppercase tracking-widest text-[#9295A8]">
              Workspace
            </p>
            <nav aria-label="Profile dashboard" className="min-h-0 flex-1 overflow-y-auto pb-4">
              <ul className="space-y-2">
                {navigationItems.map(({ label, href, icon: Icon }, index) => (
                  <li key={label}>
                    <NavLink
                      to={href}
                      end={index === 0}
                      onClick={() => { setMobileNavOpen(false); setShowProfile(false); }}
                      className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive ? "bg-[#EEF0FF] font-semibold text-[#454CE5]" : "text-[#6E7188] hover:bg-[#F7F7FF] hover:text-[#29264A]"}`}
                    >
                      <Icon size={17} aria-hidden="true" />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <button type="button" onClick={handleLogout} className="mt-auto flex w-full shrink-0 items-center gap-3 rounded-xl border-t border-[#E3E5F2] px-4 py-4 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={17} aria-hidden="true" />Log out</button>
          </aside>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-hidden border-r border-[#E3E5F2] bg-white p-5 text-[#29264A] lg:flex xl:w-72 xl:p-6">
        <a href="/" className="mb-10 text-2xl font-bold tracking-tight">
          SkillSwap<span className="text-[#454CE5]">.</span>
        </a>

        <p className="mb-4 text-xs uppercase tracking-widest text-[#9295A8]">
          Workspace
        </p>

        <nav aria-label="Profile dashboard" className="min-h-0 flex-1 overflow-y-auto pb-4">
          <ul className="space-y-2">
            {navigationItems.map(({ label, href, icon: Icon }, index) => (
              <li key={label}>
              <NavLink
                  to={href}
                  end={index === 0}
                  onClick={() => setShowProfile(false)}
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive ? "bg-[#EEF0FF] font-semibold text-[#454CE5]" : "text-[#6E7188] hover:bg-[#F7F7FF] hover:text-[#29264A]"}`}
                >
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" onClick={handleLogout} className="mt-auto flex w-full shrink-0 items-center gap-3 rounded-xl border-t border-[#E3E5F2] px-4 py-4 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={17} aria-hidden="true" />Log out</button>
      </aside>

      <main
        className="min-h-screen min-w-0 flex-1 bg-[#F7F7FF] p-4 text-[#29264A] sm:p-6 lg:p-8"
        aria-label="Dashboard content"
      >
        <div className="mx-auto mb-4 flex max-w-5xl items-center gap-3 lg:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#454CE5] text-white shadow-sm hover:bg-[#373EC9] focus:outline-none focus:ring-2 focus:ring-[#434CE8] focus:ring-offset-2"
          >
            <Menu size={21} aria-hidden="true" />
          </button>
          <span className="text-sm font-semibold text-[#17152A]">
            Your profile
          </span>
        </div>

        <div className="mx-auto mb-4 flex max-w-[1500px] items-center justify-between gap-3 border-b border-[#E2E4F2] pb-3">
          <div className="flex min-w-0 items-center gap-4"><h2 className="shrink-0 text-sm font-bold">{showProfile ? "My Profile" : activeItem.label}</h2>{!showProfile && <form action="/community" className="hidden sm:block"><label className="flex w-56 items-center gap-2 rounded-lg border border-[#E3E5F2] bg-white px-2 py-1.5 text-[#72758C]"><Search size={12} /><input name="q" placeholder="Search skills or users..." className="w-full bg-transparent text-xs text-[#29264A] outline-none placeholder:text-[#9295A8]" /></label></form>}</div>
          <div className="flex items-center gap-2 text-xs text-[#6E7188]"><NavLink to="/profile/notifications" aria-label="Notifications"><Bell size={15} aria-hidden="true" /></NavLink><span className="hidden sm:inline">{user?.name || "Your account"}</span></div>
        </div>

        {showProfile ? (
          <ProfileView
            user={user}
            onSaveUser={saveUserProfile}
            profileImage={profileImage}
            onImageChange={handleImageChange}
            skillsKnown={skillsKnown}
            setSkillsKnown={setSkillsKnown}
            skillsToLearn={skillsToLearn}
            setSkillsToLearn={setSkillsToLearn}
            knownInput={knownInput}
            setKnownInput={setKnownInput}
            learnInput={learnInput}
            setLearnInput={setLearnInput}
            editingKnown={editingKnown}
            setEditingKnown={setEditingKnown}
            editingToLearn={editingToLearn}
            setEditingToLearn={setEditingToLearn}
            experience={experience}
            setExperience={setExperience}
            portfolio={portfolio}
            setPortfolio={setPortfolio}
            experienceRole={experienceRole}
            setExperienceRole={setExperienceRole}
            experiencePlace={experiencePlace}
            setExperiencePlace={setExperiencePlace}
            portfolioTitle={portfolioTitle}
            setPortfolioTitle={setPortfolioTitle}
            portfolioUrl={portfolioUrl}
            setPortfolioUrl={setPortfolioUrl}
            editingExperience={editingExperience}
            setEditingExperience={setEditingExperience}
            editingPortfolio={editingPortfolio}
            setEditingPortfolio={setEditingPortfolio}
            addSkill={addSkill}
            removeSkill={removeSkill}
            addExperience={addExperience}
            addPortfolioItem={addPortfolioItem}
            editing={editingProfile}
            onToggleEditing={() => editingProfile ? setEditingProfile(false) : startProfileEditing()}
            onCancelEditing={cancelProfileEditing}
            onBack={() => { setShowProfile(false); setEditingProfile(false); }}
          />
        ) : (
          <Routes>
            <Route index element={<DashboardPage user={user} profileImage={profileImage} onImageChange={handleImageChange} skillsKnown={skillsKnown} skillsToLearn={skillsToLearn} experience={experience} portfolio={portfolio} onEditProfile={() => setShowProfile(true)} />} />
            <Route path="dashboard" element={<DashboardPage user={user} profileImage={profileImage} onImageChange={handleImageChange} skillsKnown={skillsKnown} skillsToLearn={skillsToLearn} experience={experience} portfolio={portfolio} onEditProfile={() => setShowProfile(true)} />} />
            <Route path="matches" element={<MyMatchesPage />} />
            <Route path="find-partner" element={<FindPartnerPage />} />
            <Route path="swap-requests" element={<SwapRequestsPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="call-logs" element={<CallLogsPage />} />
            <Route path="skill-catalog" element={<SkillCatalogPage skillsKnown={skillsKnown} skillsToLearn={skillsToLearn} />} />
            <Route path="experience" element={<ExperiencePage items={experience} onChange={setExperience} />} />
            <Route path="portfolio" element={<PortfolioPage items={portfolio} onChange={setPortfolio} />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Routes>
        )}

      </main>
    </div>
  );
}

function ProfileView({
  user, onSaveUser, profileImage, onImageChange, skillsKnown, setSkillsKnown,
  skillsToLearn, setSkillsToLearn, knownInput, setKnownInput, learnInput,
  setLearnInput, editingKnown, setEditingKnown, editingToLearn,
  setEditingToLearn, experience, setExperience, portfolio, setPortfolio,
  experienceRole, setExperienceRole, experiencePlace, setExperiencePlace,
  portfolioTitle, setPortfolioTitle, portfolioUrl, setPortfolioUrl,
  editingExperience, setEditingExperience, editingPortfolio,
  setEditingPortfolio, addSkill, removeSkill, addExperience,
  addPortfolioItem, editing, onToggleEditing, onCancelEditing, onBack,
}) {
  const [profileDraft, setProfileDraft] = useState({ name: user?.name || "", location: user?.location || user?.city || "", role: user?.role || user?.profession || "", bio: user?.bio || "" });
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setProfileDraft({ name: user?.name || "", location: user?.location || user?.city || "", role: user?.role || user?.profession || "", bio: user?.bio || "" });
  }, [user?.name, user?.location, user?.city, user?.role, user?.profession, user?.bio]);

  function finishProfileEditing() {
    if (editing) {
      if (!profileDraft.name.trim()) return;
      onSaveUser({ name: profileDraft.name.trim(), location: profileDraft.location.trim(), role: profileDraft.role.trim(), bio: profileDraft.bio.trim() });
      setProfileSaved(true);
    }
    onToggleEditing();
  }

  return (
    <div className="mx-auto max-w-5xl">
      <section className="rounded-2xl border border-[#E3E5F2] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <label className="group relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#EEF0FF] text-[#454CE5]">
            {profileImage ? <img src={profileImage} alt="Profile" className="h-full w-full object-cover" /> : <Camera size={25} />}
            <input type="file" accept="image/*" aria-label="Upload profile image" className="absolute inset-0 cursor-pointer opacity-0" onChange={onImageChange} />
          </label>
          <div className="min-w-0 flex-1">
            {editing ? <div className="grid max-w-xl gap-2 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#72758C]">Name<input value={profileDraft.name} onChange={(event) => setProfileDraft({ ...profileDraft, name: event.target.value })} maxLength={80} required className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-[#29264A]" /></label>
              <label className="text-xs font-semibold text-[#72758C]">Location<input value={profileDraft.location} onChange={(event) => setProfileDraft({ ...profileDraft, location: event.target.value })} maxLength={100} placeholder="Add your location" className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-[#29264A]" /></label>
              <label className="text-xs font-semibold text-[#72758C] sm:col-span-2">Bio<textarea value={profileDraft.bio} onChange={(event) => setProfileDraft({ ...profileDraft, bio: event.target.value })} maxLength={500} rows={3} placeholder="Tell people about yourself and the skills you can share." className="mt-1 w-full resize-y rounded-lg border border-[#DDE0EF] px-3 py-2 text-sm text-[#29264A]" /></label>
              <label className="text-xs font-semibold text-[#72758C] sm:col-span-2">Role or profession<input value={profileDraft.role} onChange={(event) => setProfileDraft({ ...profileDraft, role: event.target.value })} maxLength={100} placeholder="What do you do?" className="mt-1 w-full rounded-lg border border-[#DDE0EF] px-3 py-2 text-sm text-[#29264A]" /></label>
            </div> : <><h1 className="text-2xl font-bold text-[#29264A] sm:text-3xl">{user?.name || "Your Name"}</h1><p className="mt-1 text-sm text-[#72758C]">{user?.location || user?.city || "Add your location"}</p><p className="mt-3 text-sm text-[#454CE5]">{user?.role || user?.profession || "SkillSwap member"}</p>{user?.bio && <p className="mt-2 max-w-2xl text-sm text-[#72758C]">{user.bio}</p>}</>}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onBack} className="rounded-lg border border-[#DDE0EF] px-4 py-2.5 text-sm font-semibold text-[#454CE5] hover:bg-[#F7F7FF]">Dashboard</button>
            {editing && <button type="button" onClick={() => { setProfileDraft({ name: user?.name || "", location: user?.location || user?.city || "", role: user?.role || user?.profession || "", bio: user?.bio || "" }); setProfileSaved(false); onCancelEditing(); }} className="rounded-lg border border-[#DDE0EF] px-4 py-2.5 text-sm font-semibold text-[#6E7188] hover:bg-[#F7F7FF]">Cancel</button>}
            <button type="button" onClick={finishProfileEditing} className="inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9]"><Check size={15} />{editing ? "Save" : "Edit Profile"}</button>
          </div>
        </div>
        {profileSaved && <p role="status" className="mt-4 text-sm font-medium text-emerald-600">Profile details saved.</p>}
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <SkillSection title="Skills I Teach" description="Skills you can share with other members." placeholder="Custom skill..." input={knownInput} setInput={setKnownInput} skills={skillsKnown} onSubmit={(event) => addSkill(event, knownInput, setKnownInput, skillsKnown, setSkillsKnown)} onToggleSkill={(skill) => toggleSkill(skill, setSkillsKnown)} onRemove={(skill) => removeSkill(skill, skillsKnown, setSkillsKnown)} accent="blue" editing />
        <SkillSection title="Skills I Want to Learn" description="Skills you would like to learn." placeholder="Custom skill..." input={learnInput} setInput={setLearnInput} skills={skillsToLearn} onSubmit={(event) => addSkill(event, learnInput, setLearnInput, skillsToLearn, setSkillsToLearn)} onToggleSkill={(skill) => toggleSkill(skill, setSkillsToLearn)} onRemove={(skill) => removeSkill(skill, skillsToLearn, setSkillsToLearn)} accent="pink" editing />
      </div>

      <div className="mt-5 space-y-5">
        <ProfileListSection id="experience" title="Experience" description="Work, volunteer, or other relevant experience." icon={BriefcaseBusiness} items={experience} editing={editing && editingExperience} onToggleEditing={() => setEditingExperience((value) => !value)} onRemove={(index) => setExperience(experience.filter((_, i) => i !== index))} emptyMessage="No experience added yet.">
          <form onSubmit={addExperience} className="mt-4 grid gap-2"><input value={experienceRole} onChange={(event) => setExperienceRole(event.target.value)} placeholder="Role or experience" maxLength={80} className="rounded-xl border border-gray-200 px-4 py-3 text-sm" /><div className="flex gap-2"><input value={experiencePlace} onChange={(event) => setExperiencePlace(event.target.value)} placeholder="Organization (optional)" maxLength={80} className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm" /><button type="submit" aria-label="Add experience" className="rounded-xl bg-[#454CE5] px-4 text-white"><Plus size={20} /></button></div></form>
        </ProfileListSection>
        <ProfileListSection id="portfolio" title="Portfolio" description="Projects and work you are proud of." icon={FolderOpen} items={portfolio} editing={editing && editingPortfolio} onToggleEditing={() => setEditingPortfolio((value) => !value)} onRemove={(index) => setPortfolio(portfolio.filter((_, i) => i !== index))} emptyMessage="No portfolio items added yet.">
          <form onSubmit={addPortfolioItem} className="mt-4 grid gap-2"><input value={portfolioTitle} onChange={(event) => setPortfolioTitle(event.target.value)} placeholder="Project or link title" maxLength={80} className="rounded-xl border border-gray-200 px-4 py-3 text-sm" /><div className="flex gap-2"><input type="url" value={portfolioUrl} onChange={(event) => setPortfolioUrl(event.target.value)} placeholder="https://your-portfolio.com" className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm" /><button type="submit" aria-label="Add portfolio item" className="rounded-xl bg-[#454CE5] px-4 text-white"><Plus size={20} /></button></div></form>
        </ProfileListSection>
      </div>
    </div>
  );
}

function MetricCard({ label, value, detail }) {
  return (
    <article className="rounded-xl border border-[#E3E5F2] bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-[#72758C]">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#29264A]">{value}</p>
      <p className="mt-1 text-xs text-[#9295A8]">{detail}</p>
    </article>
  );
}

function ProfileListSection({
  id,
  title,
  description,
  icon: Icon,
  items,
  editing,
  onToggleEditing,
  onRemove,
  emptyMessage,
  children,
}) {
  return (
    <section
      id={id}
      className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8"
      aria-label={title}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#434CE8]">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#17152A]">{title}</h2>
            <button
              type="button"
              onClick={onToggleEditing}
              aria-label={`${editing ? "Done editing" : "Edit"} ${title.toLowerCase()}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-[#434CE8] hover:bg-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#434CE8]"
            >
              {editing ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Pencil size={15} aria-hidden="true" />
              )}
              {editing ? "Done" : "Edit"}
            </button>
          </div>
          <p className="mt-1 text-sm leading-6 text-gray-500">{description}</p>
        </div>
      </div>
      {editing && children}
      {items.length ? (
        <ul className="mt-5 space-y-3">
          {items.map((item, index) => (
            <li
              key={`${item.title || item.role}-${index}`}
              className="flex items-start justify-between gap-3 rounded-xl bg-[#F7F7FC] p-4"
            >
              <div className="min-w-0">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all font-semibold text-[#434CE8] hover:underline"
                  >
                    {item.title}
                  </a>
                ) : (
                  <p className="font-semibold text-[#17152A]">{item.role}</p>
                )}
                {item.place && (
                  <p className="mt-1 text-sm text-gray-500">{item.place}</p>
                )}
              </div>
              {editing && (
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`Remove ${item.title || item.role}`}
                  className="rounded-full p-1 text-gray-500 hover:bg-black/10 hover:text-gray-900"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-xl border border-dashed border-gray-200 px-4 py-5 text-center text-sm text-gray-500">
          {editing ? emptyMessage : `No ${title.toLowerCase()} added yet.`}
        </p>
      )}
    </section>
  );
}

function SkillSection({
  title,
  description,
  placeholder,
  input,
  setInput,
  skills,
  onSubmit,
  onToggleSkill,
  onRemove,
  accent,
  editing,
}) {
  const isBlue = accent === "blue";
  const [selectedCategories, setSelectedCategories] = useState([]);
  const suggestions = {
    IT: ["Python", "Web Development", "React", "Data Science", "Cybersecurity", "UI/UX Design", "JavaScript"],
    Arts: ["Drawing", "Photography", "Graphic Design", "Illustration"],
    Music: ["Guitar", "Piano", "Singing", "Music Theory"],
    Languages: ["English", "Spanish", "French", "Japanese"],
    Cooking: ["Baking", "Meal Prep", "Vegetarian Cooking"],
    Sports: ["Yoga", "Swimming", "Tennis"],
    Business: ["Marketing", "Public Speaking", "Project Management"],
    Other: ["Writing", "Gardening", "Personal Finance"],
  };

  return (
    <section
      className="rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm sm:p-6"
      aria-label={title}
    >
      <div className="flex items-start gap-2">
        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${isBlue ? "bg-emerald-500" : "bg-cyan-500"}`} />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-[#29264A]">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-[#72758C]">{description}</p>
        </div>
      </div>

      {editing && (
        <>
          <ul className="mt-4 flex min-h-9 flex-wrap gap-2">
            {skills.map((skill) => <li key={skill} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${isBlue ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-cyan-200 bg-cyan-50 text-cyan-700"}`}>{skill}<button type="button" onClick={() => onRemove(skill)} aria-label={`Remove ${skill}`} className="rounded-full p-0.5 hover:bg-black/10 hover:text-rose-600"><X size={12} /></button></li>)}
            {!skills.length && <li className="text-xs text-[#9295A8]">No skills added yet. Choose suggestions below or add a custom skill.</li>}
          </ul>
          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Skill categories">{Object.keys(suggestions).map((name) => {
            const selected = selectedCategories.includes(name);
            return <button type="button" key={name} aria-pressed={selected} onClick={() => setSelectedCategories((current) => selected ? current.filter((item) => item !== name) : [...current, name])} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${selected ? "bg-[#454CE5] text-white ring-2 ring-[#454CE5]/20" : "bg-[#EEF0F7] text-[#6E7188] hover:bg-[#E3E5F2]"}`}>{selected && <Check size={12} aria-hidden="true" />}{name}</button>;
          })}</div>
          <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Skill options">{selectedCategories.flatMap((name) => suggestions[name].map((skill) => ({ category: name, skill }))).map(({ category: name, skill }) => {
            const selected = skills.some((item) => item.toLowerCase() === skill.toLowerCase());
            return <button type="button" key={`${name}-${skill}`} aria-pressed={selected} onClick={() => onToggleSkill(skill)} className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${selected ? "border-[#454CE5] bg-[#EEF0FF] text-[#454CE5] ring-1 ring-[#454CE5]/20" : "border-[#DDE0EF] bg-white text-[#6E7188] hover:border-[#454CE5] hover:text-[#454CE5]"}`}>{selected ? <><Check size={12} aria-hidden="true" />{skill} · Selected</> : <><Plus size={12} aria-hidden="true" />{skill}</>}</button>;
          })}{selectedCategories.length === 0 && <p className="py-1 text-xs text-[#9295A8]">Select one or more categories to see skill options.</p>}</div>
          <form onSubmit={onSubmit} className="mt-3 flex gap-2">
            <label className="sr-only" htmlFor={`${accent}-skill-input`}>{placeholder}</label>
            <input id={`${accent}-skill-input`} value={input} onChange={(event) => setInput(event.target.value)} placeholder={placeholder} maxLength={50} className="min-w-0 max-w-xs rounded-lg border border-[#DDE0EF] bg-white px-3 py-2.5 text-sm outline-none placeholder:text-[#9295A8] focus:border-[#454CE5] focus:ring-2 focus:ring-[#454CE5]/10" />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DDE0EF] bg-[#EEF0FF] px-3 text-sm font-semibold text-[#454CE5] hover:bg-[#E3E5F2]"><Plus size={16} aria-hidden="true" /> Add</button>
          </form>
        </>
      )}

      {!editing && skills.length ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li
              key={skill}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium ${isBlue ? "bg-[#EEF0FF] text-[#353CC5]" : "bg-[#FCEAF4] text-[#A72B70]"}`}
            >
              {skill}
              {editing && (
                <button
                  type="button"
                  onClick={() => onRemove(skill)}
                  aria-label={`Remove ${skill}`}
                  className="rounded-full p-0.5 opacity-70 transition hover:bg-black/10 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : !editing && (
        <p className="mt-5 rounded-xl border border-dashed border-gray-200 px-4 py-5 text-center text-sm text-gray-500">
          {editing
            ? "Add a skill above to get started."
            : "No skills added yet."}
        </p>
      )}
    </section>
  );
}
