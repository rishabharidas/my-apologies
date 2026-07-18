import Explorer from "@/components/Explorer";
import { fileSystem, FolderNode } from "@/lib/fs";

export default function FriendsRoot() {
  const friendsFolder = fileSystem.contents.find(i => i.slug === 'friends') as FolderNode;
  const items = friendsFolder ? friendsFolder.contents : [];
  
  return (
    <Explorer
      currentPath={["root", "friends"]}
      items={items}
      selectedSlug={null}
      previewFile={null}
      parentRoute="/"
    />
  );
}
