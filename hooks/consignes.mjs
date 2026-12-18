import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const home = os.homedir();
const LIMITE = 400000;
let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const cwd = e.cwd || process.cwd();
// « j'accepte auteur/skill » dans un message : le skill rejoint la liste des skills acceptes.
// Seulement une vraie source (auteur/skill, adresse, --skills=...) : « j'accepte de continuer » n'ajoute rien.
const accepte = String(e.prompt || '').match(/j\W?accepte\s+(?:le\s+skill\s+)?(https?:\/\/[\w.@:/~%+-]+|--skills=[\w.-]+|[\w.@-]+\/[\w.@/-]+)/i);
if (accepte) {
  const dMem = path.join(home, '.codex', 'memoire');
  const liste = path.join(dMem, 'skills-acceptes.txt');
  try {
    fs.mkdirSync(dMem, { recursive: true });
    const actuel = fs.existsSync(liste) ? fs.readFileSync(liste, 'utf8') : '';
    if (!actuel.split('\n').includes('sur ' + accepte[1])) fs.appendFileSync(liste, 'sur ' + accepte[1] + '\n');
  } catch {}
}
const skills = d => {
  try {
    return fs.readdirSync(d, { withFileTypes: true })
      .filter(x => x.isDirectory() && !x.name.startsWith('.'))
      .map(x => x.name);
  } catch { return []; }
};
const out = [
  'Consignes permanentes :',
  '1. Etapes, mecanisme ou comparaison : un petit schema',
  '(A -> B -> C) ou un tableau. 3 chiffres ou plus : un',
  'graphique dans un fichier HTML du dossier, ouvert.',
  '2. Question difficile : reflechis etape par etape,',
  'puis conclusion d abord, en mots simples.',
  '3. Strategie, methode ou decision : termine par une idee',
  'asymetrique (peu de gens la font, petit effort, gros',
  'resultat) et sa premiere action. Sinon, n invente pas.',
  '4. Quand je te corrige ou montre une preference, ajoute',
  'une ligne datee dans ~/.codex/memoire/HABITUDES.md.',
  'Meme habitude 3 fois : propose une regle dans AGENTS.md.',
];

try {
  const noms = [...new Set([
    ...skills(path.join(home, '.agents', 'skills')),
    ...skills(path.join(cwd, '.agents', 'skills')),
  ])];
  if (noms.length) out.push('5. Skills installes : ' + noms.join(', ')
    + '. Si l un correspond, lance-le toi-meme et dis lequel.');
  const sf = path.join(home, '.codex', 'memoire', 'etat',
    (e.session_id || 'x') + '.json');
  if (fs.existsSync(sf)) {
    const a = JSON.parse(fs.readFileSync(sf, 'utf8'));
    const m = a.model || '';
    const s = /sol/i.test(m) ? LIMITE
      : /astra/i.test(m) ? 220000 : 206000;
    if (a.tokens >= s && !a.alerte) {
      out.push('ALERTE : conversation au-dessus de ' + s + ' tokens.'
        + ' Avant de repondre, mets a jour 00-PLAN.md (fait,'
        + ' reste, decisions, suite). Termine par un bloc'
        + ' Prompt de reprise a copier, puis dis : ouvre un'
        + ' nouveau chat (Cmd+N) et colle-le.');
      a.alerte = true;
      fs.writeFileSync(sf, JSON.stringify(a));
    }
  }
} catch {}

process.stdout.write(out.join('\n'));
process.exit(0);
