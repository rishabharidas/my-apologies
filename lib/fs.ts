export interface FileNode {
  name: string;
  slug: string;
  type: 'file';
  iconType: 'markdown' | 'file';
  size: string;
  date: string;
  content?: string; // Content is fetched from Private Vercel Deployment for encrypted files
  isSpecial?: boolean;
}

export interface FolderNode {
  name: string;
  slug: string;
  type: 'folder';
  contents: (FolderNode | FileNode)[];
  isSpecial?: boolean;
}

export type FSNode = FolderNode | FileNode;

export const fileSystem: FolderNode = {
  name: "root",
  slug: "root",
  type: "folder",
  contents: [
    {
      name: "README.md",
      slug: "readme",
      type: "file",
      iconType: "markdown",
      size: "1.2 KB",
      date: "Jul 18, 2026",
      content: `<h1>Personal Archives Workspace 📂</h1>
<p>Welcome to this secure communications log. This directory contains letters to some of the most important people in my life.</p>
<h2>Directory Overview</h2>
<ul>
  <li>📁 <code>friends</code> — Letters to my three close friends (Friend A, Friend B, Friend C).</li>
  <li>📁 <code class="special-item">special_person</code> — A letter to my favorite person.</li>
</ul>
<h2>Instructions</h2>
<ul>
  <li>Double-click folders (e.g. <code>friends</code>) to navigate into directories.</li>
  <li>Single-click files to open and decrypt letters.</li>
  <li>Use the top toolbar buttons (Back, Forward, Up) to navigate the path system.</li>
</ul>`
    },
    {
      name: "friends",
      slug: "friends",
      type: "folder",
      contents: [
        {
          name: "apology_friend_A.md",
          slug: "a7f2d9",
          type: "file",
          iconType: "markdown",
          size: "820 B",
          date: "Jul 15, 2026"
        },
        {
          name: "apology_friend_B.md",
          slug: "e2c5b7",
          type: "file",
          iconType: "markdown",
          size: "790 B",
          date: "Jul 16, 2026"
        },
        {
          name: "apology_friend_C.md",
          slug: "f0a8d3",
          type: "file",
          iconType: "markdown",
          size: "850 B",
          date: "Jul 17, 2026"
        }
      ]
    },
    {
      name: "special_person",
      slug: "special_person",
      type: "folder",
      isSpecial: true,
      contents: [
        {
          name: "to_her.md",
          slug: "c9b5e1",
          type: "file",
          iconType: "markdown",
          isSpecial: true,
          size: "1.4 KB",
          date: "Jul 18, 2026"
        }
      ]
    }
  ]
};
