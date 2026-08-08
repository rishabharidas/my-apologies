# 📁 Secure Workspace & Apologies Archive

A beautiful, premium glassmorphic folder-explorer dashboard interface built with **Next.js 16 (App Router)** and **Tailwind CSS**. It securely lists, checks, and decrypts personal letter correspondences using client-side **AES-256 zero-knowledge encryption** and a **Private Vercel-Deployed Repository**.

---

## 🔒 Security Architecture

- **Zero-Knowledge Decryption**: All letters are fetched as encrypted ciphertexts from your private Vercel deployment. Decryption is performed entirely inside the visitor's browser. Passwords are never sent to the server or stored in cleartext.
- **Private Repository Vault**: Raw unencrypted HTML letter files and password configurations are stored exclusively in your **Private GitHub Repository** (deployed to Vercel), separate from this public web app.
- **Identity Lock Screen**: Directories (`/friends` and `/special_person`) are cryptographically secured using SHA-256 hashes of names. Visitors must verify their name to load listing entries.
- **CORS Protection**: The private vault repository serves encrypted static JSON packages (`/letters/[slug].json`) with CORS headers configured to allow fetching from your public frontend.

---

## 🚀 Quick Setup Guide

Follow these steps to set up the workspace:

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
2. Open `.env.local` and set your Private Letters Vault Vercel deployment URL:
   ```env
   NEXT_PUBLIC_LETTERS_API_URL=https://your-private-letters-vault.vercel.app
   ```

### 3. Deploy Your Private Letters Vault
1. Use the template located in `./private-repo-template` to create a separate **Private GitHub Repository**.
2. Add your raw HTML letter files and edit `letters/config.json` inside that private repository.
3. Deploy the private repository to **Vercel**. When Vercel builds the project, it automatically runs `node build.js` to encrypt your letters and serve them at `https://your-private-letters-vault.vercel.app/letters/[slug].json`.

### 4. Run Locally
Launch the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view your secure glassmorphic workspace!

---

## 🚀 Deployment Guide

You can deploy this public archive site to both **Vercel** and **GitHub Pages**.

### A. Deploying to Vercel

1. Import this repository into your **Vercel Dashboard**.
2. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_LETTERS_API_URL` — The URL of your deployed private letters vault (e.g., `https://your-private-letters-vault.vercel.app`).
3. Click **Deploy**.

### B. Deploying to GitHub Pages

We have configured a GitHub Actions workflow at `.github/workflows/deploy.yml` that automatically builds and deploys your site to GitHub Pages whenever you push changes to `master`.

1. **Set Up GitHub Secrets**:
   Go to your GitHub repository -> **Settings** -> **Secrets and variables** -> **Actions** -> **New repository secret**, and create:
   - `NEXT_PUBLIC_LETTERS_API_URL` = `https://your-private-letters-vault.vercel.app`
2. **Configure GitHub Pages Deployment Source**:
   In repository **Settings**, click **Pages** in the left sidebar. Under **Build and deployment** -> **Source**, select **GitHub Actions**.
3. **Push to Deploy**:
   Pushing code to `master` will trigger the build and host the site at `https://<your-username>.github.io/<your-repo-name>/`.
