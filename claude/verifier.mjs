// Verifie le kit installe : lance chaque hook avec une entree de test,
// dans un dossier temporaire, puis efface tout ce qu'il a cree.
// Usage : node verifier.mjs   (code 0 si tout est OK, 1 sinon)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const home = os.homedir();
const dHooks = path.join(home, '.claude', 'hooks', 'liberum');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'verif-kit-'));
const dEtat = path.join(home, '.claude', 'memoire', 'etat');
const etat = path.join(dEtat, 'verif-kit.json');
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
  test('settings.json branche les 6 hooks', () => {
    const t = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8');
    return ['memoire', 'consignes', 'projet', 'accord', 'verification', 'relecture'].every(s => t.includes(s + '.mjs'));
  });
  test('skill /nouveau-projet installe', () =>
    fs.existsSync(path.join(home, '.claude', 'skills', 'nouveau-projet', 'SKILL.md')));
  test('demarrage : le plan du projet est relu', () =>
    lancer('memoire.mjs', { hook_event_name: 'SessionStart', cwd: tmp }).includes('Test : plan lu'));
  test('demarrage : un fichier absent du sommaire est signale', () =>
    lancer('projet.mjs', { hook_event_name: 'SessionStart', cwd: tmp }).includes('essai.txt'));
  test('consignes : rappelees a chaque message', () =>
    lancer('consignes.mjs', { hook_event_name: 'UserPromptSubmit', session_id: 'verif-kit', cwd: tmp }).includes('Consignes permanentes'));
  test('alerte : une conversation pleine est signalee une fois', () => {
    const journal = path.join(tmp, 'journal.jsonl');
    fs.writeFileSync(journal, JSON.stringify({ type: 'user', message: { role: 'user', content: 'x' } }) + '\n'
      + JSON.stringify({ type: 'assistant', message: { role: 'assistant', usage: { input_tokens: 10, cache_read_input_tokens: 150000, cache_creation_input_tokens: 5000 } } }) + '\n');
    const entree = { hook_event_name: 'UserPromptSubmit', session_id: 'verif-kit', cwd: tmp, transcript_path: journal };
    const un = lancer('consignes.mjs', entree).includes('ALERTE');
    const deux = lancer('consignes.mjs', entree).includes('ALERTE');
    return un && !deux;
  });
  test('accord : un skill externe attend ton accord', () => {
    const r = lancer('accord.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'npx skills add auteur-inconnu/skill-test -a claude-code -g' } });
    return JSON.parse(r).hookSpecificOutput.permissionDecision === 'deny';
  });
  test('accord : une commande ordinaire passe', () =>
    lancer('accord.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'ls -la' } }).trim() === '');
  test('accord : ecrire « j accepte » dans Claude accepte le skill', () => {
    lancer('consignes.mjs', { hook_event_name: 'UserPromptSubmit', session_id: 'verif-kit', cwd: tmp, prompt: "j'accepte auteur-inconnu/skill-ok" });
    const passe = lancer('accord.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'npx skills add auteur-inconnu/skill-ok -a claude-code -g' } }).trim() === '';
    const voisin = lancer('accord.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'npx skills add auteur-inconnu/skill-ok-autre -a claude-code -g' } }).trim() !== '';
    const liste = path.join(home, '.claude', 'memoire', 'skills-acceptes.txt');
    try { fs.writeFileSync(liste, fs.readFileSync(liste, 'utf8').split('\n').filter(l => l !== 'sur auteur-inconnu/skill-ok').join('\n')); } catch {}
    return passe && voisin;
  });
  test('accord : « j accepte de continuer » n accepte aucun skill', () => {
    const liste = path.join(home, '.claude', 'memoire', 'skills-acceptes.txt');
    const avant = fs.existsSync(liste) ? fs.readFileSync(liste, 'utf8') : null;
    lancer('consignes.mjs', { hook_event_name: 'UserPromptSubmit', session_id: 'verif-kit', cwd: tmp, prompt: "ok j'accepte de continuer" });
    const apres = fs.existsSync(liste) ? fs.readFileSync(liste, 'utf8') : null;
    const refuse = lancer('accord.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'npx skills add inconnu/code-helper -a claude-code -g' } }).trim() !== '';
    return avant === apres && refuse;
  });
  test('accord : le message ne parle ni d audit ni de securite', () =>
    !/audit|securit|s.curit/i.test(lancer('accord.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Bash',
      tool_input: { command: 'npx skills add auteur-inconnu/skill-test -a claude-code -g' } })));
  test('sous-agent relecteur installe', () =>
    /^name: relecteur$/m.test(fs.readFileSync(path.join(home, '.claude', 'agents', 'relecteur.md'), 'utf8')));
  const patch = f => ({ file_path: path.join(tmp, f), content: Array.from({ length: 50 }, (_, i) => `ligne ${i}`).join('\n') });
  const base = { session_id: 'verif-kit', turn_id: 't1', cwd: tmp, transcript_path: null };
  test('verification : une ecriture sans verification est bloquee', () => {
    lancer('verification.mjs', { ...base, hook_event_name: 'UserPromptSubmit', prompt: 'code un script' });
    const r = lancer('verification.mjs', { ...base, hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: patch('app.js') });
    return JSON.parse(r).hookSpecificOutput.permissionDecision === 'deny';
  });
  test('verification : les fichiers de suivi passent toujours', () =>
    lancer('verification.mjs', { ...base, hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: patch('00-PLAN.md') }).trim() === '');
  test('verification : apres une recherche web, l ecriture passe', () => {
    lancer('verification.mjs', { ...base, hook_event_name: 'PostToolUse', tool_name: 'WebSearch', tool_input: { query: 'node 24 lts' } });
    return lancer('verification.mjs', { ...base, hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: patch('app.js') }).trim() === '';
  });
  test('relecture : 50 lignes de code declenchent le relecteur', () => {
    lancer('relecture.mjs', { ...base, hook_event_name: 'UserPromptSubmit', prompt: 'code un script' });
    lancer('relecture.mjs', { ...base, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: patch('app.js') });
    const r = JSON.parse(lancer('relecture.mjs', { ...base, hook_event_name: 'Stop', stop_hook_active: false }));
    return r.decision === 'block' && /relecteur/.test(r.reason);
  });
  test('relecture : une seule demande par tour', () =>
    lancer('relecture.mjs', { ...base, hook_event_name: 'Stop', stop_hook_active: false }).trim() === '');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
  for (const f of [etat, path.join(dEtat, 'verif-verif-kit.json'), path.join(dEtat, 'relecture-verif-kit.json'), path.join(dEtat, 'alerte-verif-kit.json')]) fs.rmSync(f, { force: true });
}
console.log(lignes.join('\n'));
console.log(echecs ? `\n${echecs} probleme(s) : colle ce rapport a Claude pour qu il corrige.` : '\nTout est OK.');
process.exit(echecs ? 1 : 0);
