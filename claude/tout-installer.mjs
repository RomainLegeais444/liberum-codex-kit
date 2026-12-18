// Lance tout le kit d'un coup : installeur, outils, verification.
// Ouvert par un double-clic sur « Installer Liberum » (Mac) ou « Installer Liberum.cmd » (PC).
// A la fin, le rapport est copie : l'utilisateur n'a plus qu'a le coller dans Claude.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.dirname(fileURLToPath(import.meta.url));
const node = process.execPath;
const morceaux = [];

const capture = (titre, script) => {
  console.log('\n=== ' + titre + ' ===');
  const r = spawnSync(node, [path.join(KIT, script)], { encoding: 'utf8' });
  const sortie = ((r.stdout || '') + (r.stderr || '')).trim();
  console.log(sortie);
  morceaux.push('--- ' + titre + ' ---\n' + sortie);
};

console.log('Installation du kit Liberum. Ne ferme pas cette fenetre.');
capture('1. Le kit', 'installer.mjs');

console.log('\n=== 2. Les outils (une page Firecrawl va s ouvrir : cree ton compte gratuit, puis reviens ici) ===');
const fRapport = path.join(os.homedir(), '.claude', 'memoire', 'rapport-outils.txt');
fs.rmSync(fRapport, { force: true });
spawnSync(node, [path.join(KIT, 'outils.mjs')], { stdio: 'inherit' });
morceaux.push('--- 2. Les outils ---\n' + (fs.existsSync(fRapport) ? fs.readFileSync(fRapport, 'utf8').trim() : 'PROBLEME  les outils n ont pas donne de rapport'));

capture('3. La verification', 'verifier.mjs');

const texte = 'Rapport du kit Liberum :\n\n' + morceaux.join('\n\n');
const copie = process.env.LIBERUM_SANS_COPIE ? { status: 0 } : process.platform === 'darwin' ? spawnSync('pbcopy', { input: texte })
  : process.platform === 'win32' ? spawnSync('clip', { input: texte, shell: true })
  : { status: 1 };
const probleme = /PROBLEME/.test(texte);
console.log('\n==================================================');
console.log(probleme ? 'TERMINE, avec un probleme a regler.' : 'TERMINE : tout est installe.');
console.log(copie.status === 0
  ? 'Le rapport est copie. Retourne dans Claude, colle-le (Cmd V, ou Ctrl V sur PC), puis Entree.'
  : 'Selectionne tout le texte de cette fenetre, copie-le, et colle-le dans Claude.');
console.log('Tu peux ensuite fermer cette fenetre.');
console.log('==================================================');
