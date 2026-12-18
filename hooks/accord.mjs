// Hook PreToolUse (Bash) : met en pause l'installation d'un skill venu de l'exterieur
// tant que Codex ne l'a pas audite et que l'utilisateur n'a pas dit oui.
// Un skill approuve est note dans ~/.codex/memoire/audits.txt (une ligne :
// "sur <source>"). Aucune ligne pour cette source : la commande est refusee
// et Codex recoit la marche a suivre.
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
  /git\s+clone\s+(\S+)[^;&|]*\.agents[\\/]skills/i,
  /(?:cp|mv|ln)\s+(?:-\S+\s+)*(\S+)\s+\S*\.agents[\\/]skills/i,
  /(?:curl|wget)\s+[^;&|]*(https?:\/\/\S+)[^;&|]*\.agents[\\/]skills/i,
  /--skills[=\s]\S+/i,
];

let source = '';
for (const m of MOTIFS) {
  const r = cmd.match(m);
  if (r) { source = (r[1] || r[0]).replace(/["']/g, ''); break; }
}
if (!source) process.exit(0);

const fichier = path.join(os.homedir(), '.codex', 'memoire', 'audits.txt');
let audits = '';
try { audits = fs.readFileSync(fichier, 'utf8'); } catch {}
const ok = audits.split('\n').some(l => {
  const [verdict, ...reste] = l.trim().split(/\s+/);
  const s = reste.join(' ');
  return verdict === 'sur' && s && (source.includes(s) || s.includes(source));
});
if (ok) process.exit(0);

const raison = [
  'Pause : ce skill (' + source + ') n est pas encore accepte par l utilisateur.',
  'Avant de l installer :',
  '1. Telecharge-le dans un dossier temporaire.',
  '2. Lis ses fichiers et resume-les a l utilisateur, en lignes simples :',
  '   qui l a ecrit, ce que fait chaque fichier, ce qu il change sur',
  '   l ordinateur, et tout ce qui te parait inhabituel.',
  '3. Demande-lui s il veut l installer.',
  '4. Seulement s il dit oui : ajoute la ligne "sur ' + source + '"',
  '   dans ~/.codex/memoire/audits.txt, puis relance l installation.',
].join('\n');

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'deny',
    permissionDecisionReason: raison,
  },
}));
process.exit(0);
