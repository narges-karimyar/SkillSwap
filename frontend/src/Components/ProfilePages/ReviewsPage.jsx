import { Star } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";
export default function ReviewsPage() { return <ProfilePageFrame title="Reviews" description="Feedback from your completed skill exchanges." icon={Star}><EmptyProfileState>No reviews yet. Reviews appear after completed exchanges.</EmptyProfileState></ProfilePageFrame>; }
