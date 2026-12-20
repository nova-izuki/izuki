import { FileOrganizer } from "../FileOrganizer";
import { SpaceCard } from "../SpaceCard";

/** The Files tab: free up space, and the Smart File Organizer. */
export function FilesTab() {
  return (
    <>
      <SpaceCard />
      <FileOrganizer />
    </>
  );
}
