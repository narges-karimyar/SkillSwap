import { BookOpen, Code2, Compass, Languages, Palette, Users } from "lucide-react";

// Local mock listings preserve the existing card data. Optional details remain absent until available.
export const exchanges = [
  { id: "ava-ui-ux-design", name: "UI / UX Design", category: "Design", teachingLevel: "Intermediate", learningSkill: "JavaScript", description: "Learn to turn ideas into clear, polished interfaces and thoughtful user journeys.", icon: Palette, color: "bg-rose-50 text-rose-600", initials: "AM", person: "Ava M.", rating: "4.9" },
  { id: "jordan-javascript", name: "JavaScript", category: "Technology", teachingLevel: "Beginner friendly", learningSkill: "Spanish", description: "Build a strong foundation in JavaScript with small, practical projects.", icon: Code2, color: "bg-indigo-50 text-indigo-600", initials: "JL", person: "Jordan L.", rating: "5.0" },
  { id: "mateo-spanish", name: "Conversational Spanish", category: "Languages", teachingLevel: "All levels", learningSkill: "Photography", description: "Practice everyday Spanish in relaxed conversations at your own pace.", icon: Languages, color: "bg-amber-50 text-amber-600", initials: "MC", person: "Mateo C.", rating: "4.8" },
  { id: "sam-photography", name: "Photography", category: "Creative", teachingLevel: "Beginner friendly", learningSkill: "Public speaking", description: "Get comfortable with your camera, composition, and natural light.", icon: Compass, color: "bg-teal-50 text-teal-600", initials: "SK", person: "Sam K.", rating: "4.9" },
  { id: "riley-public-speaking", name: "Public Speaking", category: "Personal growth", teachingLevel: "All levels", learningSkill: "UI / UX Design", description: "Practice speaking with confidence and make your ideas easy to follow.", icon: Users, color: "bg-violet-50 text-violet-600", initials: "RP", person: "Riley P.", rating: "4.7" },
  { id: "noah-creative-writing", name: "Creative Writing", category: "Creative", teachingLevel: "Intermediate", learningSkill: "Python", description: "Find your voice, shape a story, and build a writing habit that sticks.", icon: BookOpen, color: "bg-sky-50 text-sky-600", initials: "NT", person: "Noah T.", rating: "5.0" },
];
