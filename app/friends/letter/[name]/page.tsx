import LetterClient from "@/components/LetterClient";
import { fileSystem, FolderNode, FileNode } from "@/lib/fs";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function FriendLetterPage({ params }: PageProps) {
  const { name } = await params;
  
  const friendsFolder = fileSystem.contents.find(i => i.slug === 'friends') as FolderNode;
  const file = friendsFolder?.contents.find(i => i.slug === name && i.type === 'file') as FileNode | undefined;

  if (!file) {
    notFound();
  }

  return (
    <LetterClient name={name} fileData={file} />
  );
}

export function generateStaticParams() {
  return [
    { name: 'a7f2d9' },
    { name: 'e2c5b7' },
    { name: 'f0a8d3' }
  ];
}
