// Installe les outils du kit (grill-me, Playwright, Firecrawl).
// A lancer par l'utilisateur lui-meme dans le Terminal :
//   node ~/.claude/kit-liberum/outils.mjs
// Sans sudo, sans mot de passe administrateur. Affiche un rapport a coller dans Claude.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rapport = [];
const ok = m => { rapport.push('OK        ' + m); console.log('\nOK        ' + m); };
const pb = m => { rapport.push('PROBLEME  ' + m); console.log('\nPROBLEME  ' + m); };
const titre = m => console.log('\n=== ' + m + ' ===');
const lancer = (cmd, env) => spawnSync(cmd, { shell: true, stdio: 'inherit', env: { ...process.env, ...env } }).status === 0;

// Les skills installes ici sont acceptes : l'utilisateur lance lui-meme ce script.
const dMem = path.join(os.homedir(), '.claude', 'memoire');
fs.mkdirSync(dMem, { recursive: true });
const liste = path.join(dMem, 'skills-acceptes.txt');
const deja = fs.existsSync(liste) ? fs.readFileSync(liste, 'utf8') : '# Skills externes acceptes par l utilisateur : une ligne "sur <source>"\n';
const ajouts = ['sur mattpocock/skills', 'sur --skills=claude'].filter(l => !deja.includes(l));
fs.writeFileSync(liste, deja + (ajouts.length ? ajouts.join('\n') + '\n' : ''));

// 1. grill-me
titre('1 sur 3 : grill-me (les questions avant un projet flou)');
if (lancer('npx -y skills add mattpocock/skills --skill grill-me -a claude-code -g')) ok('grill-me installe');
else pb('grill-me ne s est pas installe : copie le message d erreur au-dessus dans Claude');

// 2. Playwright
titre('2 sur 3 : Playwright (ouvrir un site, cliquer, faire une capture)');
let pw = lancer('npm install -g @playwright/cli@latest');
if (!pw) {
  const prefixe = path.join(os.homedir(), '.npm-global');
  console.log('\nPas les droits sur le dossier global de npm : on passe par ' + prefixe);
  lancer('npm config set prefix "' + prefixe + '"');
  const bin = process.platform === 'win32' ? prefixe : path.join(prefixe, 'bin');
  process.env.PATH = bin + path.delimiter + process.env.PATH;
  pw = lancer('npm install -g @playwright/cli@latest');
  if (pw && process.platform !== 'win32') {
    const rc = path.join(os.homedir(), process.env.SHELL && process.env.SHELL.endsWith('bash') ? '.bashrc' : '.zshrc');
    const ligne = 'export PATH="$HOME/.npm-global/bin:$PATH"';
    const actuel = fs.existsSync(rc) ? fs.readFileSync(rc, 'utf8') : '';
    if (!actuel.includes(ligne)) fs.appendFileSync(rc, '\n' + ligne + '\n');
  }
}
if (pw && lancer('playwright-cli install --skills=claude --global')) ok('Playwright installe');
else pb('Playwright ne s est pas installe : copie le message d erreur au-dessus dans Claude');

// 3. Firecrawl
titre('3 sur 3 : Firecrawl (chercher et lire sur internet)');
console.log('Une page va s ouvrir dans ton navigateur : cree ton compte gratuit, puis reviens ici.');
if (lancer('npx -y firecrawl-cli@latest init --all --browser')) ok('Firecrawl installe');
else pb('Firecrawl ne s est pas installe : copie le message d erreur au-dessus dans Claude');

fs.writeFileSync(path.join(dMem, 'rapport-outils.txt'), rapport.join('\n') + '\n');
console.log('\n========== RAPPORT : copie tout ce bloc et colle-le dans Claude ==========');
for (const l of rapport) console.log(l);
console.log(rapport.some(l => l.startsWith('PROBLEME')) ? 'Il reste un probleme.' : 'Les 3 outils sont installes.');
console.log('Ensuite : node ~/.claude/kit-liberum/verifier.mjs');
