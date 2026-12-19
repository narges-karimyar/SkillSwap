import { MessageCircle } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";
export default function MessagesPage() { return <ProfilePageFrame title="Messages" description="Conversations with your SkillSwap partners." icon={MessageCircle}><EmptyProfileState>Your conversations will appear here.</EmptyProfileState></ProfilePageFrame>; }
