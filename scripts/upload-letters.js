const { loadEnvConfig } = require('@next/env');
const CryptoJS = require('crypto-js');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Use the service role key for write access, or fallback to anon key
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Error: Supabase credentials missing in environment variables!");
  console.error("Please configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function uploadLetters() {
  console.log("🚀 Starting database upload of encrypted letters...");
  
  // 1. Read config.json
  const configPath = path.join(__dirname, '../letters/config.json');
  if (!fs.existsSync(configPath)) {
    console.error("❌ Error: letters/config.json not found!");
    process.exit(1);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  const records = [];

  for (const slug in config) {
    const item = config[slug];
    const htmlPath = path.join(__dirname, '../letters', `${item.name}.html`);
    
    if (!fs.existsSync(htmlPath)) {
      console.warn(`⚠️ Warning: HTML file for ${slug} (${item.name}.html) not found. Skipping.`);
      continue;
    }
    
    const content = fs.readFileSync(htmlPath, 'utf8');
    
    // Encrypt content and name dynamically using AES-256
    const ciphertext = CryptoJS.AES.encrypt(content, item.password).toString();
    const encryptedName = CryptoJS.AES.encrypt(item.name, item.password).toString();
    
    records.push({
      slug: slug, // Safe secure ID key (e.g. 'a7f2d9')
      title: item.title,
      size: item.size,
      date: item.date,
      is_special: item.isSpecial,
      encrypted_content: ciphertext,
      encrypted_name: encryptedName,
      password_hint: item.hint
    });
  }

  if (records.length === 0) {
    console.error("❌ Error: No valid letters were encrypted.");
    process.exit(1);
  }

  console.log(`🔒 Encrypted ${records.length} letters successfully.`);
  
  // 2. Upload/Upsert to Supabase
  console.log("📡 Connecting to Supabase and upserting records...");
  const { error } = await supabase
    .from('letters')
    .upsert(records, { onConflict: 'slug' });

  if (error) {
    console.error("❌ Database upload failed:", error.message);
    console.error("Details:", error.details || error.hint || "");
    console.error("Make sure your tables are initialized and your API keys have write permissions.");
    process.exit(1);
  }

  console.log("✅ Database updated successfully! Encrypted letters are now live in the cloud.");
}

uploadLetters().catch(err => {
  console.error("❌ Upload process crashed:", err);
  process.exit(1);
});
