const fs = require('fs');
const path = require('path');

const lettersDir = path.join(__dirname, '../letters');

// 1. Create letters/ folder if missing
if (!fs.existsSync(lettersDir)) {
  fs.mkdirSync(lettersDir);
  console.log("📁 Created /letters directory.");
}

// 2. Default config layout (Generic Placeholder Templates for Git Safety)
const defaultConfig = {
  "a7f2d9": {
    "name": "john",
    "isSpecial": false,
    "password": "johnpassword",
    "hint": "john + password (default: johnpassword)"
  },
  "e2c5b7": {
    "name": "alex",
    "isSpecial": false,
    "password": "alexpassword",
    "hint": "alex + password (default: alexpassword)"
  },
  "f0a8d3": {
    "name": "david",
    "isSpecial": false,
    "password": "davidpassword",
    "hint": "david + password (default: davidpassword)"
  },
  "c9b5e1": {
    "name": "emma",
    "isSpecial": true,
    "password": "emmapassword",
    "hint": "emma + password (default: emmapassword)"
  }
};

const configPath = path.join(lettersDir, 'config.json');
if (!fs.existsSync(configPath)) {
  fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2), 'utf8');
  console.log("📄 Created letters/config.json with default skeleton values.");
}

// 3. Default HTML files (Generic Placeholder Templates for Git Safety)
const defaultLetters = {
  "john.html": `<h1>Apology to John 📝</h1>
<p>Dear John,</p>
<p>I am writing this to sincerely apologize for my recent actions. I know I let you down, and I deeply regret it.</p>
<p>I hope we can talk this through soon.</p>
<p>Your Friend</p>`,

  "alex.html": `<h1>Apology to Alex 📝</h1>
<p>Dear Alex,</p>
<p>I want to apologize for the misunderstanding that came between us. I realize my words were thoughtless.</p>
<p>Let's catch up when you're free.</p>
<p>Sincerely,<br>Your Friend</p>`,

  "david.html": `<h1>Apology to David 📝</h1>
<p>Dear David,</p>
<p>I am truly sorry for the distance that has developed between us recently.</p>
<p>I hope you can forgive me. Let's catch up soon.</p>
<p>Warmest regards,<br>Your Friend</p>`,

  "emma.html": `<h1 class="special-item">Apology to Emma 🌹</h1>
<p>Dear Emma,</p>
<p>I wanted to write this to apologize for my shortcomings. You are incredibly special to me, and my intention was never to make you feel stressed or uncomfortable.</p>
<p>I will respect your space and your boundaries completely.</p>
<p>With respect and sincerity,<br>Someone who cares</p>`
};

for (const fileName in defaultLetters) {
  const filePath = path.join(lettersDir, fileName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, defaultLetters[fileName], 'utf8');
    console.log(`📄 Created letters/${fileName} default template.`);
  }
}

console.log("✅ Initialization complete! All letter folders and templates are ready.");
