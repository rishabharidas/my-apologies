'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CryptoJS from 'crypto-js';
import { FileNode } from '@/lib/fs';

interface LetterClientProps {
  name: string;
  fileData: FileNode;
}

export default function LetterClient({ name, fileData }: LetterClientProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [encryptedPayload, setEncryptedPayload] = useState<string | null>(null);
  const [encryptedNamePayload, setEncryptedNamePayload] = useState<string | null>(null);
  const [passwordHint, setPasswordHint] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [decryptedHTML, setDecryptedHTML] = useState<string | null>(null);
  const [unlockedName, setUnlockedName] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check if the letter was already decrypted in this tab session
    const savedDecrypted = sessionStorage.getItem(`decrypted_${name}`);
    if (savedDecrypted) {
      setDecryptedHTML(savedDecrypted);
      const isSpecial = name === 'to_her';
      const sessionKey = isSpecial ? 'unlocked_special_name' : 'unlocked_friend_name';
      setUnlockedName(sessionStorage.getItem(sessionKey));
      setIsAuthorized(true);
      setLoading(false);
      return;
    }

    // 2. Fetch the encrypted ciphertext, encrypted name, & hint from Private Vercel Deployment (with local fallback)
    const fetchEncryptedContent = async () => {
      try {
        const rawUrl = (process.env.NEXT_PUBLIC_LETTERS_API_URL || '').trim();
        const isPlaceholder = !rawUrl || rawUrl.includes('your-private-letters-vault') || rawUrl.includes('example.com');
        const baseUrl = isPlaceholder ? '' : rawUrl.replace(/\/+$/, '');

        const primaryUrl = baseUrl ? `${baseUrl}/letters/${name}.json` : `/letters/${name}.json`;

        let res: Response | null = null;

        try {
          res = await fetch(primaryUrl);
        } catch (primaryErr) {
          console.warn(`Primary fetch to ${primaryUrl} failed. Checking local fallback...`, primaryErr);
        }

        // Fallback to local /letters/${name}.json if primary remote URL failed or returned error
        if ((!res || !res.ok) && baseUrl) {
          try {
            res = await fetch(`/letters/${name}.json`);
          } catch (fallbackErr) {
            console.warn("Local fallback fetch also failed:", fallbackErr);
          }
        }

        if (!res || !res.ok) {
          throw new Error(`Failed to load letter package (${res ? `HTTP ${res.status}` : 'Network Error'})`);
        }

        const data = await res.json();

        if (!data || !data.encrypted_content) {
          console.error("Invalid payload format received:", data);
          setIsAuthorized(false);
        } else {
          setEncryptedPayload(data.encrypted_content);
          setEncryptedNamePayload(data.encrypted_name);
          setPasswordHint(data.password_hint || null);
          setIsAuthorized(false);
        }
      } catch (err) {
        console.error("Failed to load encrypted letter from private vault:", err);
        setErrorMsg('❌ Could not connect to private letters vault. Check NEXT_PUBLIC_LETTERS_API_URL.');
        setIsAuthorized(false);
      } finally {
        setLoading(false);
      }
    };

    fetchEncryptedContent();

    // Pull verified name from parent explorer folder session if it exists
    if (typeof window !== 'undefined') {
      const isSpecial = name === 'c9b5e1';
      const sessionKey = isSpecial ? 'unlocked_special_name' : 'unlocked_friend_name';
      const parentName = sessionStorage.getItem(sessionKey);
      if (parentName) {
        setUnlockedName(parentName);
      }
    }
  }, [name]);

  const handleDecrypt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!encryptedPayload || !encryptedNamePayload) {
      setErrorMsg('❌ Communication payload not loaded. Check connection.');
      return;
    }
    
    try {
      // Perform local AES-256 decryption of content and recipient name
      const bytesContent = CryptoJS.AES.decrypt(encryptedPayload, passwordInput);
      const textContent = bytesContent.toString(CryptoJS.enc.Utf8);
      
      const bytesName = CryptoJS.AES.decrypt(encryptedNamePayload, passwordInput);
      const textName = bytesName.toString(CryptoJS.enc.Utf8);
      
      // Validate if the decrypted text is our HTML layout string
      if (textContent && textContent.trim().length > 0 && (textContent.includes('<h1>') || textContent.includes('<p>'))) {
        sessionStorage.setItem(`decrypted_${name}`, textContent);
        
        // Save unlocked identity details to session
        const cleanName = textName.trim().toLowerCase();
        const isSpecial = name === 'c9b5e1';
        const sessionKey = isSpecial ? 'unlocked_special_name' : 'unlocked_friend_name';
        const sessionSlugKey = isSpecial ? 'unlocked_special_slug' : 'unlocked_friend_slug';
        
        sessionStorage.setItem(sessionKey, cleanName);
        sessionStorage.setItem(sessionSlugKey, name);
        
        setDecryptedHTML(textContent);
        setUnlockedName(cleanName);
        setIsAuthorized(true);
        setErrorMsg('');
      } else {
        setErrorMsg('❌ Invalid Decryption Key. Decryption Failed.');
      }
    } catch (err) {
      setErrorMsg('❌ Invalid Decryption Key. Decryption Failed.');
    }
  };

  const getDynamicFileName = () => {
    if (unlockedName) {
      return name === 'c9b5e1' ? `to_${unlockedName}.md` : `apology_${unlockedName}.md`;
    }
    return fileData.name;
  };

  const getCapitalizedRecipient = () => {
    if (unlockedName) {
      return unlockedName.charAt(0).toUpperCase() + unlockedName.slice(1);
    }
    return 'Authorized Reader';
  };

  // Loading state
  if (loading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-[#0f0e0c] flex flex-col justify-center items-center font-mono text-[#39ff14] select-none gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#39ff14]"></div>
        <div className="text-[14px] tracking-wider animate-pulse">ESTABLISHING SECURE VAULT CONNECTION...</div>
      </div>
    );
  }

  // Decryption Prompt state (Unauthorized)
  if (isAuthorized === false) {
    return (
      <div className="min-h-screen w-full bg-[#121214] bg-[radial-gradient(circle_at_center,rgba(25,20,35,0.45)_0%,rgba(5,5,6,1)_100%)] flex items-center justify-center p-6 select-none">
        
        {/* Decorative background grid overlays */}
        <div className="absolute inset-0 z-0 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:30px_30px] bg-center opacity-60"></div>

        <form 
          onSubmit={handleDecrypt}
          className="relative z-10 max-w-sm w-full border border-[var(--border-color)] bg-[var(--bg-explorer)] backdrop-blur-[var(--glass-blur)] rounded-2xl p-8 shadow-[var(--glass-shadow)] flex flex-col items-center text-center gap-5 animate-[modal-scale-up_0.3s_cubic-bezier(0.34,1.56,0.64,1)]"
        >
          <div className="w-14 h-14 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-lg shadow-amber-950/20">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          
          <div className="flex flex-col gap-1.5 font-sans">
            <h1 className="text-md font-bold text-[var(--text-primary)] tracking-wide uppercase">
              Decryption Key Required
            </h1>
            <p className="text-[13px] text-[var(--text-muted)] leading-relaxed">
              File <code>{getDynamicFileName()}</code> is protected by cryptographic lock. Enter authorization key to decrypt and read this file.
            </p>
          </div>

          <div className="w-full flex flex-col gap-3 mt-2">
            <input
              type="password"
              placeholder="Enter authorization password..."
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="w-full bg-[rgba(0,0,0,0.15)] border border-[var(--border-color)] rounded-lg p-3 text-center text-white placeholder-stone-500 focus:border-[var(--accent-primary)] focus:outline-none font-mono text-[14px] tracking-widest focus:ring-1 focus:ring-[var(--accent-primary)] transition-all"
              autoFocus
            />
            {errorMsg && (
              <div className="text-[12px] text-red-500 font-medium">
                {errorMsg}
              </div>
            )}
            {passwordHint && (
              <div className="flex flex-col items-center gap-1.5 mt-1 select-none">
                <button
                  type="button"
                  onClick={() => setShowHint(!showHint)}
                  className="text-[12px] text-[var(--accent-secondary)] hover:underline flex items-center gap-1.5 cursor-pointer font-medium"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                    <path d="M12 17h.01"/>
                  </svg>
                  {showHint ? "Hide Password Hint" : "View Password Hint"}
                </button>
                {showHint && (
                  <div className="text-[12px] leading-relaxed text-amber-500/80 bg-amber-500/5 border border-amber-500/10 rounded-lg p-2.5 w-full animate-[fade-in_0.2s_ease] text-center font-sans">
                    💡 Hint: {passwordHint}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[var(--accent-primary)] hover:opacity-90 text-white font-medium text-[13px] transition-all cursor-pointer border border-transparent shadow-sm"
          >
            Decrypt Correspondence
          </button>

          <button
            type="button"
            onClick={() => router.push('/')}
            className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors hover:underline cursor-pointer"
          >
            Return to Workspace Console
          </button>
        </form>
      </div>
    );
  }

  // Decrypted Lined stationery paper rendering
  return (
    <div className="min-h-screen w-full bg-[#181614] bg-[radial-gradient(circle_at_center,rgba(40,36,32,0.6)_0%,rgba(10,9,8,1)_100%)] flex justify-center items-center py-16 px-4 select-text">
      
      {/* Stationery Paper */}
      <div className="w-full max-w-[640px] bg-[#fdfbf6] rounded-sm p-8 sm:p-16 shadow-[0_30px_70px_rgba(0,0,0,0.6)] relative overflow-hidden transition-all duration-300">
        
        {/* Paper texture overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none paper-texture"></div>

        {/* Traditional lined paper decoration */}
        <div className="absolute top-0 bottom-0 left-[48px] sm:left-[72px] w-[1px] bg-red-200 pointer-events-none"></div>

        {/* Back control buttons */}
        <div className="absolute top-6 right-6 flex items-center gap-3 no-print">
          <button 
            onClick={() => window.close()} 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-600 hover:text-stone-800 font-sans text-[12px] font-medium transition-all cursor-pointer shadow-sm"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
            Close Tab
          </button>
        </div>

        {/* Letter details */}
        <div className="mt-8 font-sans text-stone-400 text-[11px] uppercase tracking-wider mb-8 border-b border-stone-200/50 pb-4">
          <div>File: {getDynamicFileName()}</div>
          <div>Recipient: {getCapitalizedRecipient()}</div>
          <div>Archived: {fileData.date}</div>
          <div>Security Canal: Decrypted SEC-104</div>
        </div>

        {/* Handwritten Letter body */}
        <div className="font-serif text-[#2d3748] text-[17px] leading-[32px] tracking-wide pl-8 sm:pl-12 paper-lines-grid select-text">
          <div 
            className="stationery-content"
            dangerouslySetInnerHTML={{ __html: decryptedHTML || '' }}
          />
          <div className="mt-12 pt-6 font-handwriting text-blue-700 text-[26px] tracking-wider text-right italic font-semibold">
            Your Friend
          </div>
        </div>

      </div>
    </div>
  );
}
