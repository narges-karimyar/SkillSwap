import { FolderOpen } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";
export default function PortfolioPage({ items = [] }) {
  return (
    <ProfilePageFrame
      title="Portfolio"
      description="Projects and work you have shared."
      icon={FolderOpen}
    >
      {items.length ? (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li
              key={`${item.title}-${index}`}
              className="rounded-xl bg-[#F7F7FF] p-4"
            >
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#454CE5] hover:underline"
              >
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyProfileState>No portfolio items added yet.</EmptyProfileState>
      )}
    </ProfilePageFrame>
  );
}
