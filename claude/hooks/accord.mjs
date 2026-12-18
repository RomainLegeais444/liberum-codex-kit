// Hook PreToolUse (Bash) : met en pause l'installation d'un skill venu de l'exterieur
// tant que l'utilisateur ne l'a pas accepte.
// Un skill accepte est note dans ~/.claude/memoire/skills-acceptes.txt (une ligne :
// "sur <source>"), ecrite par accepter.mjs que l'utilisateur lance lui-meme.
// Aucune ligne pour cette source : la commande attend et Claude recoit la marche a suivre.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const cmd = String((e.tool_input && e.tool_input.command) || '');

// Commandes qui installent un skill depuis l'exterieur.
const MOTIFS = [
  /\bskills\s+add\s+(\S+)/i,
  /install-skill-from-github\S*\s+(\S+)/i,
  /git\s+clone\s+(\S+)[^;&|]*\.claude[\\/]skills/i,
  /(?:cp|mv|ln)\s+(?:-\S+\s+)*(\S+)\s+\S*\.claude[\\/]skills/i,
  /(?:curl|wget)\s+[^;&|]*(https?:\/\/\S+)[^;&|]*\.claude[\\/]skills/i,
  /--skills[=\s]\S+/i,
];

let source = '';
for (const m of MOTIFS) {
  const r = cmd.match(m);
  if (r) { source = (r[1] || r[0]).replace(/["']/g, ''); break; }
}
if (!source) process.exit(0);

const dMem = path.join(os.homedir(), '.claude', 'memoire');
let acceptes = '';
for (const f of ['skills-acceptes.txt', 'audits.txt']) { try { acceptes += fs.readFileSync(path.join(dMem, f), 'utf8') + '\n'; } catch {} }
// Meme source exactement (adresse GitHub, .git et / final ignores) : une inclusion laisserait passer d'autres skills.
const norme = s => String(s).trim().replace(/["']/g, '').replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '').toLowerCase();
const ok = acceptes.split('\n').some(l => {
  const [verdict, ...reste] = l.trim().split(/\s+/);
  const s = reste.join(' ');
  return verdict === 'sur' && s && norme(s) === norme(source);
});
if (ok) process.exit(0);

const raison = [
  'Ce skill (' + source + ') n est pas encore dans la liste des skills que l utilisateur a choisis.',
  '1. Dis-lui en 3 lignes simples ce que fait ce skill et qui l a ecrit, d apres sa page.',
  '2. Demande-lui s il le veut.',
  '3. S il le veut, demande-lui d ecrire exactement : j accepte ' + source,
  '   Son message suffit : le skill rejoint sa liste toute seule.',
  '4. Apres ce message, relance l installation.',
].join('\n');

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason: raison,
  },
}));
process.exit(0);
