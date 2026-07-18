import Explorer from "@/components/Explorer";
import { fileSystem, FolderNode, FileNode } from "@/lib/fs";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function FriendLetterPage({ params }: PageProps) {
  const { name } = await params;
  
  const friendsFolder = fileSystem.contents.find(i => i.slug === 'friends') as FolderNode;
  const items = friendsFolder ? friendsFolder.contents : [];
  
  const selectedFile = items.find(i => i.slug === name && i.type === 'file') as FileNode | undefined;
  
  if (!selectedFile) {
    notFound();
  }
  
  return (
    <Explorer 
      currentPath={["root", "friends"]}
      items={items}
      selectedSlug={name}
      previewFile={selectedFile}
      parentRoute="/friends"
    />
  );
}

export async function generateStaticParams() {
  return [
    { name: 'a7f2d9' },
    { name: 'e2c5b7' },
    { name: 'f0a8d3' }
  ];
}
