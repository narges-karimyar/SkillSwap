import { Bell } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";
export default function NotificationsPage() { return <ProfilePageFrame title="Notifications" description="Updates about your account and skill exchanges." icon={Bell}><EmptyProfileState>You’re all caught up.</EmptyProfileState></ProfilePageFrame>; }
