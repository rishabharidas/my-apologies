import Explorer from "@/components/Explorer";
import { fileSystem, FolderNode } from "@/lib/fs";

export default function SpecialPersonRoot() {
  const specialFolder = fileSystem.contents.find(i => i.slug === 'special_person') as FolderNode;
  const items = specialFolder ? specialFolder.contents : [];
  
  return (
    <Explorer 
      currentPath={["root", "special_person"]}
      items={items}
      selectedSlug={null}
      previewFile={null}
      parentRoute="/"
    />
  );
}
