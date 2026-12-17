// Verifie le kit installe : lance chaque hook avec une entree de test,
// dans un dossier temporaire, puis efface tout ce qu'il a cree.
// Usage : node verifier.mjs   (code 0 si tout est OK, 1 sinon)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const home = os.homedir();
const dHooks = path.join(home, '.codex', 'hooks');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'verif-kit-'));
const etat = path.join(home, '.codex', 'memoire', 'etat', 'verif-kit.json');
const lignes = [];
let echecs = 0;
const test = (nom, fn) => {
  try { const r = fn(); lignes.push((r ? 'OK       ' : 'PROBLEME ') + nom); if (!r) echecs++; }
  catch (err) { lignes.push('PROBLEME ' + nom + ' (' + (err.code === 'ENOENT' || /Cannot find module/.test(String(err.stderr)) ? 'fichier du hook introuvable' : err.message.split('\n')[0]) + ')'); echecs++; }
};
const lancer = (script, entree) => execFileSync(process.execPath, [path.join(dHooks, script)],
  { input: JSON.stringify(entree), encoding: 'utf8', timeout: 15000, stdio: ['pipe', 'pipe', 'pipe'] });

try {
  fs.writeFileSync(path.join(tmp, '00-PLAN.md'), 'Test : plan lu\n');
  fs.writeFileSync(path.join(tmp, 'SOMMAIRE.md'), '00-PLAN.md : le plan\n');
  fs.writeFileSync(path.join(tmp, 'essai.txt'), '');

  test('Node.js ' + process.version, () => Number(process.versions.node.split('.')[0]) >= 20);
  test('hooks.json branche les 4 hooks', () => {
    const t = fs.readFileSync(path.join(home, '.codex', 'hooks.json'), 'utf8');
    return ['memoire', 'consignes', 'projet', 'securite'].every(s => t.includes(s + '.mjs'));
  });
  test('skill $nouveau-projet installe', () =>
    fs.existsSync(path.join(home, '.agents', 'skills', 'nouveau-projet', 'SKILL.md')));
  test('demarrage : le plan du projet est relu', () =>
    lancer('memoire.mjs', { hook_event_name: 'SessionStart', cwd: tmp }).includes('Test : plan lu'));
  test('demarrage : un fichier absent du sommaire est signale', () =>
    lancer('projet.mjs', { hook_event_name: 'SessionStart', cwd: tmp }).includes('essai.txt'));
  test('jauge : l alerte part au-dessus du seuil', () => {
    lancer('memoire.mjs', { hook_event_name: 'PostModelRequest', session_id: 'verif-kit', model: 'verif',
      token_usage: { input_tokens: 410000 } });
    return lancer('consignes.mjs', { hook_event_name: 'UserPromptSubmit', session_id: 'verif-kit', cwd: tmp })
      .includes('ALERTE');
  });
  test('securite : un skill externe non audite est bloque', () => {
    const r = lancer('securite.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'npx skills add auteur-inconnu/skill-test -a codex -g' } });
    return JSON.parse(r).hookSpecificOutput.permissionDecision === 'deny';
  });
  test('securite : une commande ordinaire passe', () =>
    lancer('securite.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'ls -la' } }).trim() === '');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.rmSync(etat, { force: true });
}
console.log(lignes.join('\n'));
console.log(echecs ? `\n${echecs} probleme(s) : colle ce rapport a Codex pour qu il corrige.` : '\nTout est OK.');
process.exit(echecs ? 1 : 0);
