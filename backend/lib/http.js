export function publicUser(user) {
  if (!user) return null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || "",
    bio: user.bio || "",
    location: user.location || "",
    profession: user.profession || "",
    skillsOffered: user.skillsOffered || [],
    skillsWanted: user.skillsWanted || [],
    experience: user.experience || [],
    portfolio: user.portfolio || [],
    memberStatus: user.memberStatus || "free",
    instructorStatus: user.instructorStatus || "none",
    role: user.role || "member",
    verifiedAt: user.verifiedAt || null,
    createdAt: user.createdAt,
  };
}

export function publicMember(user) {
  const result = publicUser(user);
  if (!result) return null;
  delete result.email;
  delete result.role;
  return result;
}

export function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function slugify(value) {
  return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120);
}

export function asId(value) {
  return String(value?._id || value || "");
}
