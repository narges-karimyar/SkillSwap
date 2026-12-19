import { Repeat2 } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";
export default function SwapRequestsPage() { return <ProfilePageFrame title="Swap Requests" description="Manage incoming and sent skill exchange requests." icon={Repeat2}><EmptyProfileState>You don’t have any swap requests yet.</EmptyProfileState></ProfilePageFrame>; }
