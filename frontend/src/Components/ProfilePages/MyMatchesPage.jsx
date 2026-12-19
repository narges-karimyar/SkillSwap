import { UsersRound } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState, ProfileActionLink } from "./ProfilePageFrame";
export default function MyMatchesPage() { return <ProfilePageFrame title="My Matches" description="People whose skills align with yours." icon={UsersRound}><EmptyProfileState>You have no matches to show yet. Add skills to your profile to find potential partners.</EmptyProfileState><div className="mt-4 text-center"><ProfileActionLink to="/community">Find partners</ProfileActionLink></div></ProfilePageFrame>; }
