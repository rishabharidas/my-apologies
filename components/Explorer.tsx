'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FSNode, FileNode } from '@/lib/fs';

interface ExplorerProps {
  currentPath: string[]; // e.g. ["root", "friends"]
  items: FSNode[];
  selectedSlug: string | null;
  previewFile: FileNode | null;
  parentRoute: string | null; // Route to go "Up"
}

export default function Explorer({
  currentPath,
  items,
  selectedSlug,
  previewFile,
  parentRoute
}: ExplorerProps) {
  const router = useRouter();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  // Folder Identity Protection States
  const [folderAuthGranted, setFolderAuthGranted] = useState<boolean | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Unlocked identity values for dynamic renaming
  const [unlockedFriendSlug, setUnlockedFriendSlug] = useState<string | null>(null);
  const [unlockedFriendName, setUnlockedFriendName] = useState<string | null>(null);
  const [unlockedSpecialSlug, setUnlockedSpecialSlug] = useState<string | null>(null);
  const [unlockedSpecialName, setUnlockedSpecialName] = useState<string | null>(null);

  const isFriendsFolder = currentPath.includes("friends");
  const isSpecialFolder = currentPath.includes("special_person");
  const isFolderProtected = isFriendsFolder || isSpecialFolder;

  // Initialize and track theme & check folder locks
  useEffect(() => {
    const savedTheme = localStorage.getItem('explorer-theme') as 'light' | 'dark' | null;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    
    setTheme(initialTheme);
    document.body.className = `theme-${initialTheme}`;

    // Folder security check
    if (!isFolderProtected) {
      setFolderAuthGranted(true);
    } else {
      const sessionKey = isFriendsFolder ? 'folder_auth_friends' : 'folder_auth_special_person';
      const hasAuth = sessionStorage.getItem(sessionKey);
      if (hasAuth === 'true') {
        setFolderAuthGranted(true);
      } else {
        setFolderAuthGranted(false);
      }
    }

    // Load dynamic renaming variables from session storage
    if (typeof window !== 'undefined') {
      setUnlockedFriendSlug(sessionStorage.getItem('unlocked_friend_slug'));
      setUnlockedFriendName(sessionStorage.getItem('unlocked_friend_name'));
      setUnlockedSpecialSlug(sessionStorage.getItem('unlocked_special_slug'));
      setUnlockedSpecialName(sessionStorage.getItem('unlocked_special_name'));
    }
  }, [currentPath, isFolderProtected, isFriendsFolder, folderAuthGranted]);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.body.className = `theme-${nextTheme}`;
    localStorage.setItem('explorer-theme', nextTheme);
  };

  // Up Navigation helper
  const handleUp = () => {
    if (parentRoute) {
      router.push(parentRoute);
    }
  };

  // Back/Forward standard browser actions
  const handleBack = () => {
    router.back();
  };

  const handleForward = () => {
    router.forward();
  };

  // Node navigation/selection logic
  const handleRowClick = (node: FSNode) => {
    setSelectedName(node.name);
    if (node.type === 'folder') {
      // Single-click folder navigation
      router.push(`/${node.slug}`);
    } else if (node.type === 'file') {
      const parentDir = currentPath[currentPath.length - 1];
      if (parentDir === 'friends' || parentDir === 'special_person') {
        // Open protected letters in new tab on single click
        window.open(`/${parentDir}/letter/${node.slug}`, '_blank');
      } else {
        // Normal files preview inline
        router.push(`/?preview=${node.slug}`);
      }
    }
  };

  // Address Bar Crumb Navigation
  const handleCrumbClick = (crumb: string) => {
    if (crumb === 'root') {
      router.push('/');
    } else {
      router.push(`/${crumb}`);
    }
  };

  // Cryptographic identity check (SHA-256 check)
  const handleNameVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim().toLowerCase();

    if (!cleanName) return;

    try {
      // Hash name using native web cryptography
      const encoder = new TextEncoder();
      const data = encoder.encode(cleanName);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Secure hashes corresponding to lowercase names.
      // The plain-text names are never exposed in the source code!
      const friendHashes = [
        '98752ebdb751e13a42092c4a06147b03019f0dc1ac4f8b8060d144999d4b1aeb',
        '1df38cbe202365fc6f2265391ef6aad4e52c7c09ce837bd191e4081b8749e341',
        '42b5bf6a3fa51849bc05c7050141a81591133b5f470cdef4ff6628e1222ff0a1'
      ];
      const specialHashes = [
        '7d6b374c1330929d7b539a8d3c62fa3872846225ce3fc0d51883c7f4e4c32edc'
      ];

      if (isFriendsFolder) {
        if (hashHex === '98752ebdb751e13a42092c4a06147b03019f0dc1ac4f8b8060d144999d4b1aeb') {
          sessionStorage.setItem('folder_auth_friends', 'true');
          sessionStorage.setItem('unlocked_friend_slug', 'a7f2d9');
          sessionStorage.setItem('unlocked_friend_name', cleanName);
          setFolderAuthGranted(true);
          setAuthError('');
        } else if (hashHex === '1df38cbe202365fc6f2265391ef6aad4e52c7c09ce837bd191e4081b8749e341') {
          sessionStorage.setItem('folder_auth_friends', 'true');
          sessionStorage.setItem('unlocked_friend_slug', 'e2c5b7');
          sessionStorage.setItem('unlocked_friend_name', cleanName);
          setFolderAuthGranted(true);
          setAuthError('');
        } else if (hashHex === '42b5bf6a3fa51849bc05c7050141a81591133b5f470cdef4ff6628e1222ff0a1') {
          sessionStorage.setItem('folder_auth_friends', 'true');
          sessionStorage.setItem('unlocked_friend_slug', 'f0a8d3');
          sessionStorage.setItem('unlocked_friend_name', cleanName);
          setFolderAuthGranted(true);
          setAuthError('');
        } else {
          setAuthError('❌ Identity verification failed. Access Denied.');
        }
      } else if (isSpecialFolder) {
        if (hashHex === '7d6b374c1330929d7b539a8d3c62fa3872846225ce3fc0d51883c7f4e4c32edc') {
          sessionStorage.setItem('folder_auth_special_person', 'true');
          sessionStorage.setItem('unlocked_special_slug', 'c9b5e1');
          sessionStorage.setItem('unlocked_special_name', cleanName);
          setFolderAuthGranted(true);
          setAuthError('');
        } else {
          setAuthError('❌ Identity verification failed. Access Denied.');
        }
      }
    } catch (err) {
      console.error("Hashing failed:", err);
      setAuthError('❌ Cryptographic error during verification.');
    }
  };

  // Helper to dynamically rename file listings based on who logged in
  const getDisplayName = (node: FSNode) => {
    if (node.type === 'file') {
      if (node.slug === 'a7f2d9' && unlockedFriendSlug === 'a7f2d9' && unlockedFriendName) {
        return `apology_${unlockedFriendName}.md`;
      }
      if (node.slug === 'e2c5b7' && unlockedFriendSlug === 'e2c5b7' && unlockedFriendName) {
        return `apology_${unlockedFriendName}.md`;
      }
      if (node.slug === 'f0a8d3' && unlockedFriendSlug === 'f0a8d3' && unlockedFriendName) {
        return `apology_${unlockedFriendName}.md`;
      }
      if (node.slug === 'c9b5e1' && unlockedSpecialSlug === 'c9b5e1' && unlockedSpecialName) {
        return `to_${unlockedSpecialName}.md`;
      }
    }
    return node.name;
  };

  return (
    <>
      {/* Decorative Gradients */}
      <div className="absolute inset-0 z-[-1] pointer-events-none bg-[radial-gradient(circle_at_10%_20%,var(--mesh-color-1)_0%,transparent_45%),radial-gradient(circle_at_90%_80%,var(--mesh-color-2)_0%,transparent_50%)] bg-fixed"></div>
      <div className="absolute inset-0 z-[-1] pointer-events-none bg-[linear-gradient(var(--grid-color)_1px,transparent_1px),linear-gradient(90deg,var(--grid-color)_1px,transparent_1px)] bg-[size:30px_30px] bg-center opacity-60"></div>

      <main className="w-[90%] max-w-[800px] bg-[var(--bg-explorer)] border border-[var(--border-color)] rounded-xl shadow-[var(--glass-shadow)] backdrop-blur-[var(--glass-blur)] flex flex-col overflow-hidden animate-[window-appear_0.6s_cubic-bezier(0.16,1,0.3,1)_both]">
        
        {/* Top Navbar Toolbar */}
        <header className="h-[52px] border-b border-[var(--border-color)] flex items-center px-4 bg-[var(--header-bg)] gap-4 select-none">
          <div className="flex gap-1.5">
            <button 
              className="bg-transparent border border-[var(--border-color)] text-[var(--text-muted)] w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-all duration-200 enabled:hover:bg-white/5 enabled:hover:text-[var(--text-primary)] enabled:hover:border-[var(--border-hover)] disabled:opacity-30 disabled:cursor-not-allowed" 
              onClick={handleBack} 
              title="Back"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button 
              className="bg-transparent border border-[var(--border-color)] text-[var(--text-muted)] w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-all duration-200 enabled:hover:bg-white/5 enabled:hover:text-[var(--text-primary)] enabled:hover:border-[var(--border-hover)] disabled:opacity-30 disabled:cursor-not-allowed" 
              onClick={handleForward} 
              title="Forward"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
            <button 
              className="bg-transparent border border-[var(--border-color)] text-[var(--text-muted)] w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-all duration-200 enabled:hover:bg-white/5 enabled:hover:text-[var(--text-primary)] enabled:hover:border-[var(--border-hover)] disabled:opacity-30 disabled:cursor-not-allowed" 
              onClick={handleUp} 
              disabled={!parentRoute} 
              title="Up"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
            </button>
          </div>
          
          <div className="flex-1 flex items-center bg-[var(--address-bg)] border border-[var(--border-color)] rounded-md h-8 px-2.5 gap-2 min-w-0">
            <span className="flex items-center text-[var(--text-muted)] shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            </span>
            <div className="flex-1 text-[13px] text-[var(--text-muted)] flex items-center overflow-x-auto scrollbar-none whitespace-nowrap">
              {currentPath.map((crumb, idx) => {
                return (
                  <React.Fragment key={idx}>
                    <span 
                      className={`text-[var(--text-primary)] font-medium cursor-pointer transition-colors duration-150 hover:text-[var(--accent-secondary)] ${idx === currentPath.length - 1 ? 'text-[var(--accent-primary)] font-semibold' : ''}`}
                      onClick={() => handleCrumbClick(crumb)}
                    >
                      {crumb === "root" ? "workspace" : crumb}
                    </span>
                    {idx < currentPath.length - 1 && (
                      <span className="mx-1.5 opacity-50 text-[var(--text-muted)]">/</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
          
          <button className="bg-transparent border border-[var(--border-color)] text-[var(--text-muted)] w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-all duration-200 enabled:hover:bg-white/5 enabled:hover:text-[var(--text-primary)] enabled:hover:border-[var(--border-hover)] disabled:opacity-30 disabled:cursor-not-allowed" onClick={toggleTheme} title="Toggle Light/Dark Theme">
            {theme === 'light' ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
            )}
          </button>
        </header>

        {/* Inner layout panel content */}
        <div className="relative flex-1 min-h-[350px] flex flex-col justify-between">
          
          {/* Identity lock screen overlay */}
          {folderAuthGranted === false ? (
            <div className="absolute inset-0 bg-black/10 backdrop-blur-xl flex flex-col items-center justify-center p-8 gap-5 z-20 animate-[fade-in_0.25s_ease] select-none text-center">
              <div className="w-14 h-14 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20 shadow-lg shadow-rose-950/20">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div className="flex flex-col gap-1 max-w-xs">
                <h2 className="text-[15px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Directory Access Locked
                </h2>
                <p className="text-[12px] text-[var(--text-muted)] leading-relaxed">
                  Folder <code>{currentPath[currentPath.length - 1]}</code> is restricted. Please verify your identity name to load listings.
                </p>
              </div>

              <form onSubmit={handleNameVerify} className="w-full max-w-[280px] flex flex-col gap-2.5 mt-2">
                <input 
                  type="text" 
                  placeholder="Enter your name..."
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full bg-[var(--address-bg)] border border-[var(--border-color)] rounded-lg p-2.5 text-center text-white placeholder-stone-500 focus:border-[var(--accent-primary)] focus:outline-none text-[13px] transition-all"
                  autoFocus
                />
                {authError && (
                  <div className="text-[11px] text-red-500 font-medium leading-relaxed">
                    {authError}
                  </div>
                )}
                <div className="flex gap-2">
                  <button 
                    type="button"
                    onClick={handleUp}
                    className="flex-1 py-2 border border-[var(--border-color)] rounded-lg text-[12px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2 bg-[var(--accent-primary)] hover:opacity-90 text-white rounded-lg text-[12px] font-semibold transition-all cursor-pointer border border-transparent"
                  >
                    Verify Name
                  </button>
                </div>
              </form>
            </div>
          ) : null}

          {/* Table list content (blurred if locked) */}
          <div className={`flex-1 ${folderAuthGranted === false ? 'blur-sm pointer-events-none' : ''}`}>
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  <th className="text-left p-2.5 px-4 font-semibold text-[var(--text-muted)] border-b border-[var(--border-color)] bg-[rgba(255,255,255,0.01)] select-none">Name</th>
                  <th className="text-left p-2.5 px-4 font-semibold text-[var(--text-muted)] border-b border-[var(--border-color)] bg-[rgba(255,255,255,0.01)] select-none hidden sm:table-cell">Size</th>
                  <th className="text-left p-2.5 px-4 font-semibold text-[var(--text-muted)] border-b border-[var(--border-color)] bg-[rgba(255,255,255,0.01)] select-none hidden sm:table-cell">Date Modified</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center text-[var(--text-muted)] p-6">
                      Empty Folder
                    </td>
                  </tr>
                ) : (
                  items.map((node, idx) => {
                    const isFolder = node.type === "folder";
                    const isSelected = selectedSlug === node.slug || selectedName === node.name;
                    const isSpecial = node.isSpecial;

                    return (
                      <tr 
                        key={idx} 
                        className={`cursor-pointer transition-colors duration-150 hover:bg-white/[0.02] ${isSelected ? 'bg-[var(--selected-bg)]' : ''} group`}
                        onClick={() => handleRowClick(node)}
                      >
                        <td className="p-2.5 px-4 border-b border-[var(--border-color)]">
                          <div className="flex items-center gap-2 text-[var(--text-primary)] font-medium">
                            <span className="flex items-center justify-center shrink-0">
                              {isFolder ? (
                                <svg className={isSpecial ? "text-[#f43f5e]" : "text-[#f4b400]"} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
                                </svg>
                              ) : (
                                <svg className={node.iconType === "markdown" ? "text-[#38bdf8]" : "text-[#8b949e]"} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17h6"/><path d="M9 12h6"/><path d="M9 7h4"/>
                                </svg>
                              )}
                            </span>
                            <span className={`group-hover:underline ${isSpecial ? "text-[#f43f5e] font-semibold" : ""}`}>
                              {getDisplayName(node)}
                            </span>
                          </div>
                        </td>
                        <td className="p-2.5 px-4 border-b border-[var(--border-color)] text-[var(--text-muted)] hidden sm:table-cell">{node.type === 'file' ? node.size : "--"}</td>
                        <td className="p-2.5 px-4 border-b border-[var(--border-color)] text-[var(--text-muted)] hidden sm:table-cell">{node.type === 'file' ? node.date : "--"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Bottom File Preview Panel */}
            <div className={`border-t border-[var(--border-color)] bg-[var(--preview-bg)] p-5 ${previewFile ? 'block' : 'hidden'}`}>
              {previewFile && (
                <>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-3 pb-1.5 border-b border-[var(--border-color)]">
                    Preview — {getDisplayName(previewFile)}
                  </div>
                  <div 
                    className="text-[14px] leading-relaxed text-[var(--text-primary)] [&_h1]:text-[20px] [&_h1]:mb-3 [&_h1]:text-[var(--text-primary)] [&_h1]:border-b [&_h1]:border-[var(--border-color)] [&_h1]:pb-1.5 [&_h2]:text-[15px] [&_h2]:my-4 [&_h2]:text-[var(--text-primary)] [&_p]:mb-3 [&_ul]:pl-5 [&_ul]:mb-3 [&_li]:mb-1 [&_code]:font-mono [&_code]:bg-[var(--code-bg)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:font-mono [&_pre]:text-[12.5px] [&_pre]:bg-[var(--code-bg)] [&_pre]:p-3 [&_pre]:rounded-md [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-[var(--code-border)] [&_pre]:text-[var(--code-color)] [&_a]:text-[var(--accent-secondary)] [&_a]:no-underline hover:[&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: previewFile.content || '' }}
                  />
                </>
              )}
            </div>
          </div>

          {/* Status Bar Footer */}
          <footer className="h-7 border-t border-[var(--border-color)] bg-[var(--footer-bg)] flex items-center justify-between px-4 text-[11px] text-[var(--text-muted)] select-none">
            <div>{items.length} items</div>
            <div>{previewFile ? getDisplayName(previewFile) : selectedSlug ? getDisplayName({ slug: selectedSlug, name: `${selectedSlug}.md`, type: 'file' } as any) : "No selection"}</div>
          </footer>
        </div>
      </main>
    </>
  );
}
