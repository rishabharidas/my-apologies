import Explorer from "@/components/Explorer";
import { fileSystem, FolderNode, FileNode } from "@/lib/fs";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function SpecialLetterPage({ params }: PageProps) {
  const { name } = await params;
  
  const specialFolder = fileSystem.contents.find(i => i.slug === 'special_person') as FolderNode;
  const items = specialFolder ? specialFolder.contents : [];
  
  const selectedFile = items.find(i => i.slug === name && i.type === 'file') as FileNode | undefined;
  
  if (!selectedFile) {
    notFound();
  }
  
  return (
    <Explorer 
      currentPath={["root", "special_person"]}
      items={items}
      selectedSlug={name}
      previewFile={selectedFile}
      parentRoute="/special_person"
    />
  );
}

export async function generateStaticParams() {
  return [
    { name: 'c9b5e1' }
  ];
}
