import LetterClient from "@/components/LetterClient";
import { fileSystem, FolderNode, FileNode } from "@/lib/fs";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function SpecialLetterPage({ params }: PageProps) {
  const { name } = await params;
  
  const specialFolder = fileSystem.contents.find(i => i.slug === 'special_person') as FolderNode;
  const file = specialFolder?.contents.find(i => i.slug === name && i.type === 'file') as FileNode | undefined;

  if (!file) {
    notFound();
  }

  return (
    <LetterClient name={name} fileData={file} />
  );
}

export function generateStaticParams() {
  return [
    { name: 'c9b5e1' }
  ];
}
