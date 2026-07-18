# 📁 Secure Workspace & Apologies Archive

A beautiful, premium glassmorphic folder-explorer dashboard interface built with **Next.js 16 (App Router)** and **Tailwind CSS**. It securely lists, checks, and decrypts personal letter correspondences using client-side **AES-256 zero-knowledge encryption** and a **Supabase Cloud Database**.

---

## 🔒 Security Architecture
- **Zero-Knowledge Decryption**: All letters are stored in the database as encrypted ciphertext. Decryption is performed entirely inside the visitor's browser. Passwords are never sent to the server or stored in database cleartext.
- **Identity Lock Screen**: Directories (`/friends` and `/special_person`) are cryptographically secured using SHA-256 hashes of names. Visitors must verify their name to load listing entries.
- **No Git Leaks**: Private credential configs, passwords, and raw HTML templates are git-ignored (`/letters` and `.env.local`) to prevent leaks to public repositories.

---

## 🚀 Quick Setup Guide (For New Clones)

Follow these steps to set up the project locally:

### 1. Install Dependencies
Clone the repository and install packages:
```bash
npm install
```

### 2. Configure Environment Variables
1. Copy the example environment template:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and fill in your Supabase project parameters:
   - `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase URL.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase Public Client Key.
   - `SUPABASE_SERVICE_ROLE_KEY` — Your Supabase Secret Service Key (used by the offline database seeding script).

### 3. Initialize Your Letters Folder & Templates
Because the `letters/` folder is git-ignored, you must initialize it locally. We have built an automated bootstrap command to create this folder and populate it with default config files and letter templates:
```bash
npm run setup
```
This script will instantly create:
- **`letters/`** folder.
- **`letters/config.json`** containing the file metadata configurations (slugs, file titles, dates, passwords, and password hints).
- **`letters/*.html`** containing the default letter content templates for your friends and your special person.

You can open the generated HTML files in any text editor or browser to edit their contents one by one, and adjust passwords/hints inside `config.json`.


### 4. Initialize Your Supabase Database
1. Go to your **Supabase Dashboard** and open the **SQL Editor** tab on the left sidebar.
2. Create a new query, paste the table initialization script below, and click **Run**:
   ```sql
   CREATE TABLE IF NOT EXISTS public.letters (
       slug text PRIMARY KEY,
       title text NOT NULL,
       size text NOT NULL,
       date text NOT NULL,
       is_special boolean DEFAULT false,
       encrypted_content text NOT NULL,
       encrypted_name text NOT NULL,
       password_hint text,
       created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
   );

   -- Enable RLS (Row Level Security)
   ALTER TABLE public.letters ENABLE ROW LEVEL SECURITY;

   -- Allow anyone to query the encrypted letters (only decryptable with correct passwords)
   CREATE POLICY "Allow anonymous read access" ON public.letters 
       FOR SELECT USING (true);
   ```

### 5. Encrypt & Upload Letters
Execute the automated sync script to encrypt your local HTML files using the passwords in `config.json` and upload the ciphertexts to Supabase:
```bash
node scripts/upload-letters.js
```
*(Alternatively, running `npm run build` will trigger this script automatically before compiling).*

### 6. Run Locally
Launch the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view your secure glassmorphic workspace!

---

## 🚀 Deployment Guide

You can deploy this static archive site to both **Vercel** and **GitHub Pages**.

### A. Deploying to Vercel (Recommended for testing)

1. Go to your **Vercel Dashboard** and click **Add New** -> **Project**.
2. Import your GitHub repository.
3. Under **Environment Variables**, add your public Supabase client keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**. Vercel will automatically detect the static build settings and deploy the app!
   *(Note: The build command is fail-safe. Since the raw `letters/` folder is git-ignored, the deploy pipeline will skip database synchronization and successfully compile the code.)*

### B. Deploying to GitHub Pages

We have configured a GitHub Actions workflow at `.github/workflows/deploy.yml` that builds and deploys your site to GitHub Pages automatically whenever you push code changes to the `master` branch.

1. **Set Up GitHub Secrets**:
   Go to your GitHub repository -> **Settings** -> **Secrets and variables** -> **Actions** -> **New repository secret**, and create:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. **Configure GitHub Pages Deployment Source**:
   In repository **Settings**, click **Pages** in the left sidebar. Under **Build and deployment** -> **Source**, select **GitHub Actions** from the dropdown menu.
3. **Push to Deploy**:
   Pushing code to `master` will trigger the build and host the site at `https://<your-username>.github.io/<your-repo-name>/`.
