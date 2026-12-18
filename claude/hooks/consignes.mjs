import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const home = os.homedir();
let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const cwd = e.cwd || process.cwd();
// « j'accepte auteur/skill » dans un message : le skill rejoint la liste des skills acceptes.
// Seulement une vraie source (auteur/skill, adresse, --skills=...) : « j'accepte de continuer » n'ajoute rien.
const accepte = String(e.prompt || '').match(/j\W?accepte\s+(?:le\s+skill\s+)?(https?:\/\/[\w.@:/~%+-]+|--skills=[\w.-]+|[\w.@-]+\/[\w.@/-]+)/i);
if (accepte) {
  const dMem = path.join(home, '.claude', 'memoire');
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
  'une ligne datee dans ~/.claude/memoire/HABITUDES.md.',
  'Meme habitude 3 fois : propose une regle dans CLAUDE.md.',
];

try {
  const noms = [...new Set([
    ...skills(path.join(home, '.claude', 'skills')),
    ...skills(path.join(cwd, '.claude', 'skills')),
  ])];
  if (noms.length) out.push('5. Skills installes : ' + noms.join(', ')
    + '. Si l un correspond, lance-le toi-meme et dis lequel.');
} catch {}

// Conversation pleine : Claude Code n'envoie pas le nombre de tokens aux hooks, on le lit
// dans le journal de la session (dernier message de Claude : entree + cache).
// Seuil reglable dans ~/.claude/memoire/reglages.json : { "alerte_tokens": 140000 }
try {
  const mem = path.join(home, '.claude', 'memoire');
  let R = {};
  try { R = JSON.parse(fs.readFileSync(path.join(mem, 'reglages.json'), 'utf8')); } catch {}
  const seuil = Number(R.alerte_tokens) || 140000;
  let tokens = 0;
  if (e.transcript_path && fs.existsSync(e.transcript_path)) {
    const fd = fs.openSync(e.transcript_path, 'r');
    const taille = fs.fstatSync(fd).size, n = Math.min(taille, 800000);
    const buf = Buffer.alloc(n);
    fs.readSync(fd, buf, 0, n, taille - n);
    fs.closeSync(fd);
    const lignes = buf.toString('utf8').split('\n');
    for (let i = lignes.length - 1; i >= 0 && !tokens; i--) {
      if (!lignes[i].includes('"usage"')) continue;
      try {
        const o = JSON.parse(lignes[i]);
        const u = o.message && o.message.usage;
        if (o.type === 'assistant' && !o.isSidechain && u)
          tokens = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      } catch {}
    }
  }
  const sid = String(e.session_id || 'x').replace(/[^\w.-]/g, '_');
  const sf = path.join(mem, 'etat', 'alerte-' + sid + '.json');
  const deja = fs.existsSync(sf);
  if (tokens >= seuil && !deja) {
    out.push('ALERTE : conversation au-dessus de ' + seuil + ' tokens (' + tokens + ').'
      + ' Avant de repondre, mets a jour 00-PLAN.md (fait,'
      + ' reste, decisions, suite). Termine par un bloc'
      + ' Prompt de reprise a copier, puis dis : ouvre une'
      + ' nouvelle session (Cmd+N, ou Ctrl+N sur PC) et colle-le.');
    fs.mkdirSync(path.join(mem, 'etat'), { recursive: true });
    fs.writeFileSync(sf, JSON.stringify({ tokens }));
  } else if (deja && tokens && tokens < seuil * 0.6) fs.rmSync(sf, { force: true }); // conversation resumee : l'alerte pourra revenir
} catch {}

process.stdout.write(out.join('\n'));
process.exit(0);
