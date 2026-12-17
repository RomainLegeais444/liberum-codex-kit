// Hook "relecture" : apres un codage important, un sous-agent relit le code
// sans l'historique de la conversation, sur un petit modele (agent "relecteur",
// fichier ~/.codex/agents/relecteur.toml).
// PostToolUse (apply_patch) : compte les lignes de code modifiees dans le tour.
// SubagentStart (relecteur) : note que la relecture a eu lieu.
// Stop : seuil atteint et pas de relecture -> Codex continue et lance le relecteur.
// Reglages (facultatif) dans ~/.codex/memoire/reglages.json :
//   { "relecture": true, "relecture_lignes": 40, "relecture_fichiers": 3 }
// Le message de l'utilisateur contient "sans relecture" : rien n'est demande.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const ev = e.hook_event_name || '';
const mem = path.join(os.homedir(), '.codex', 'memoire');
const dEtat = path.join(mem, 'etat');
const sid = String(e.session_id || 'sans-session').replace(/[^\w.-]/g, '_');
const tour = String(e.turn_id || '');
const fEtat = path.join(dEtat, `relecture-${sid}.json`);
const lire = () => { try { return JSON.parse(fs.readFileSync(fEtat, 'utf8')); } catch { return {}; } };
const ecrire = x => { fs.mkdirSync(dEtat, { recursive: true }); fs.writeFileSync(fEtat, JSON.stringify(x)); };
const R = (() => { try { return JSON.parse(fs.readFileSync(path.join(mem, 'reglages.json'), 'utf8')); } catch { return {}; } })();
const SEUIL_LIGNES = Number(R.relecture_lignes) || 40;
const SEUIL_FICHIERS = Number(R.relecture_fichiers) || 3;
const CODE = /\.(m?js|cjs|jsx|tsx?|py|php|rb|go|rs|java|kt|swift|c|cc|cpp|h|cs|sh|sql|html?|css|scss|vue|svelte|json|ya?ml|toml)$/i;
const fini = () => { if (ev === 'Stop' || ev === 'SubagentStop') process.stdout.write('{}'); process.exit(0); };

if (R.relecture === false) fini();
let s = { tour, lignes: 0, fichiers: [], relu: false, saute: false, ...lire() };
if (tour && s.tour !== tour) s = { tour, lignes: 0, fichiers: [], relu: false, saute: false };

if (ev === 'UserPromptSubmit') {
  s.saute = /sans\s+relecture/i.test(String(e.prompt || ''));
  ecrire(s); fini();
}

if (ev === 'PostToolUse') {
  const patch = String((e.tool_input && e.tool_input.command) || '');
  let courant = '';
  for (const l of patch.split('\n')) {
    const m = l.match(/^\*\*\* (?:Add|Update) File: (.+)$/);
    if (m) { courant = m[1].trim(); if (CODE.test(courant) && !s.fichiers.includes(courant)) s.fichiers.push(courant); continue; }
    if (CODE.test(courant) && /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l)) s.lignes++;
  }
  ecrire(s); fini();
}

if (ev === 'SubagentStart') {
  if (/relecteur/i.test(String(e.agent_type || ''))) { s.relu = true; ecrire(s); }
  fini();
}

if (ev === 'Stop') {
  const important = s.lignes >= SEUIL_LIGNES || s.fichiers.length >= SEUIL_FICHIERS;
  if (!important || s.relu || s.saute || e.stop_hook_active) fini();
  s.relu = true; ecrire(s); // une seule demande par tour, meme si Codex ne la suit pas
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: [
      `Codage important dans ce tour (${s.lignes} lignes, ${s.fichiers.length} fichier(s) de code).`,
      'Avant de conclure, lance le sous-agent "relecteur" avec SEULEMENT :',
      '1. le but du changement en 2 phrases,',
      '2. la liste des fichiers modifies : ' + s.fichiers.slice(0, 12).join(', ') + ',',
      '3. la commande pour tester, si elle existe.',
      'Ne lui donne pas l historique ni ton raisonnement : il doit juger le code seul.',
      'Ensuite, corrige les defauts reels qu il trouve, relance le test, et resume',
      'a l utilisateur ce qui a ete relu et corrige.',
    ].join('\n'),
  }));
  process.exit(0);
}
fini();
