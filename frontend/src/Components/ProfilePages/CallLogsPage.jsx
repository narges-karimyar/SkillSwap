import { Phone } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";
export default function CallLogsPage() { return <ProfilePageFrame title="Call Logs" description="Review your recent partner calls." icon={Phone}><EmptyProfileState>No calls have been logged yet.</EmptyProfileState></ProfilePageFrame>; }
