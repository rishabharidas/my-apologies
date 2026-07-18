const CryptoJS = require('crypto-js');
const fs = require('fs');
const path = require('path');

// 1. Read config.json
const configPath = path.join(__dirname, '../letters/config.json');
if (!fs.existsSync(configPath)) {
  console.error("Error: letters/config.json not found!");
  process.exit(1);
}
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

console.log("==========================================================================");
console.log("               SUPABASE DATABASE SETUP & INSERT GENERATOR                 ");
console.log("==========================================================================");
console.log("\n--- STEP 1: SQL to create the table inside your Supabase SQL Editor ---");
console.log(`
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
`);

console.log("--- STEP 2: SQL to insert the encrypted rows ---");
const values = [];

for (const slug in config) {
  const item = config[slug];
  const htmlPath = path.join(__dirname, '../letters', `${item.name}.html`);
  
  if (!fs.existsSync(htmlPath)) {
    console.warn(`Warning: Letter HTML file not found at ${htmlPath}. Skipping.`);
    continue;
  }
  
  // Read HTML file contents
  const content = fs.readFileSync(htmlPath, 'utf8');
  
  // Encrypt the HTML content and the name using the password key
  const ciphertext = CryptoJS.AES.encrypt(content, item.password).toString();
  const encryptedName = CryptoJS.AES.encrypt(item.name, item.password).toString();
  
  // Clean escaping single quotes for SQL string literal safety
  const escapedHint = item.hint ? item.hint.replace(/'/g, "''") : "";
  values.push(`('${slug}', '${item.title}', '${item.size}', '${item.date}', ${item.isSpecial}, '${ciphertext}', '${encryptedName}', '${escapedHint}')`);
}

if (values.length === 0) {
  console.error("No valid letters were encrypted. Please check config.json and the HTML files.");
  process.exit(1);
}

console.log(`
INSERT INTO public.letters (slug, title, size, date, is_special, encrypted_content, encrypted_name, password_hint)
VALUES 
${values.join(",\n")}
ON CONFLICT (slug) DO UPDATE SET
    encrypted_content = EXCLUDED.encrypted_content,
    encrypted_name = EXCLUDED.encrypted_name,
    title = EXCLUDED.title,
    size = EXCLUDED.size,
    date = EXCLUDED.date,
    password_hint = EXCLUDED.password_hint;
`);

console.log("==========================================================================");
console.log("Copy and paste the above SQL statements directly into your Supabase project.");
console.log("==========================================================================");
