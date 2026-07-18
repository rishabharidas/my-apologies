import Explorer from "@/components/Explorer";
import { fileSystem, FileNode } from "@/lib/fs";

export default function Home() {
  const readme = fileSystem.contents.find(i => i.slug === 'readme') as FileNode;
  
  return (
    <Explorer 
      currentPath={["root"]}
      items={fileSystem.contents}
      selectedSlug="readme"
      previewFile={readme || null}
      parentRoute={null}
    />
  );
}
