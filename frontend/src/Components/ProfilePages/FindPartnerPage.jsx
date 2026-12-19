import { Search } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState, ProfileActionLink } from "./ProfilePageFrame";
export default function FindPartnerPage() { return <ProfilePageFrame title="Find Partner" description="Discover people to learn and exchange skills with." icon={Search}><EmptyProfileState>Explore the community to find a learning partner.</EmptyProfileState><div className="mt-4 text-center"><ProfileActionLink to="/community">Browse the community</ProfileActionLink></div></ProfilePageFrame>; }
