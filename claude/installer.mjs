// Installe le kit Liberum dans ~/.claude (Claude Code, app de bureau Claude). Relancable sans risque :
// sauvegarde avant chaque ecriture, rien d'efface hors de ses propres hooks.
// Usage : node installer.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.dirname(fileURLToPath(import.meta.url));
const home = os.homedir();
const claude = path.join(home, '.claude');
const dHooks = path.join(claude, 'hooks', 'liberum');
const dMem = path.join(claude, 'memoire');
const date = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const rapport = [];
const ok = t => rapport.push('OK       ' + t);
const slash = p => p.split(path.sep).join('/');
const sauver = f => { if (fs.existsSync(f)) fs.copyFileSync(f, `${f}.avant-kit-${date}`); };

try {
  // 1. Dossiers et scripts
  fs.mkdirSync(dHooks, { recursive: true });
  fs.mkdirSync(path.join(dMem, 'etat'), { recursive: true });
  const SCRIPTS = ['memoire.mjs', 'consignes.mjs', 'projet.mjs', 'accord.mjs', 'verification.mjs', 'relecture.mjs'];
  for (const s of SCRIPTS) fs.copyFileSync(path.join(KIT, 'hooks', s), path.join(dHooks, s));
  ok(SCRIPTS.length + ' hooks copies dans ' + slash(dHooks));

  // 2. Sous-agent relecteur (petit modele, sans contexte)
  const dAgents = path.join(claude, 'agents');
  fs.mkdirSync(dAgents, { recursive: true });
  const fa = path.join(dAgents, 'relecteur.md');
  const autre = (f, src) => fs.existsSync(f) && fs.readFileSync(f, 'utf8') !== fs.readFileSync(src, 'utf8');
  const aSoi = autre(fa, path.join(KIT, 'agents', 'relecteur.md'));
  sauver(fa);
  fs.copyFileSync(path.join(KIT, 'agents', 'relecteur.md'), fa);
  ok('sous-agent relecteur installe dans ' + slash(fa) + (aSoi ? ' (ton ancien relecteur.md est garde a cote, en .avant-kit-' + date + ')' : ''));

  // 3. Skill nouveau-projet (skill du kit, donc deja accepte)
  const dSkill = path.join(claude, 'skills', 'nouveau-projet');
  const fSkill = path.join(dSkill, 'SKILL.md');
  const sSoi = autre(fSkill, path.join(KIT, 'skills', 'nouveau-projet', 'SKILL.md'));
  if (sSoi) sauver(fSkill);
  fs.cpSync(path.join(KIT, 'skills', 'nouveau-projet'), dSkill, { recursive: true });
  ok('skill /nouveau-projet installe dans ' + slash(dSkill) + (sSoi ? ' (ton ancien SKILL.md est garde a cote, en .avant-kit-' + date + ')' : ''));

  // 4. Carnet d'habitudes et liste des skills acceptes
  const hab = path.join(dMem, 'HABITUDES.md');
  if (!fs.existsSync(hab)) fs.writeFileSync(hab, '# Carnet d\'habitudes\n\n## Notes\n');
  const acc = path.join(dMem, 'skills-acceptes.txt');
  if (!fs.existsSync(acc)) fs.writeFileSync(acc, '# Skills externes acceptes par l utilisateur : une ligne "sur <source>"\n');
  ok('carnet HABITUDES.md et liste skills-acceptes.txt prets');

  // 5. settings.json : nos hooks avec chemins complets, tout le reste garde tel quel
  const fj = path.join(claude, 'settings.json');
  let conf = {};
  if (fs.existsSync(fj)) {
    try { conf = JSON.parse(fs.readFileSync(fj, 'utf8')); }
    catch { throw new Error('settings.json existe mais n est pas du JSON valide : corrige-le puis relance.'); }
  }
  if (!conf || typeof conf !== 'object' || Array.isArray(conf)) throw new Error('settings.json a une forme inattendue : corrige-le puis relance.');
  conf.hooks = conf.hooks && typeof conf.hooks === 'object' ? conf.hooks : {};
  const node = slash(process.execPath);
  const h = s => ({ type: 'command', command: `"${node}" "${slash(path.join(dHooks, s))}"` });
  const nous = /[\\/]\.claude[\\/]hooks[\\/]liberum[\\/](memoire|consignes|projet|accord|verification|relecture)\.mjs/;
  for (const ev of Object.keys(conf.hooks)) {
    if (!Array.isArray(conf.hooks[ev])) continue;
    conf.hooks[ev] = conf.hooks[ev]
      .map(g => ({ ...g, hooks: (g.hooks || []).filter(x => !nous.test(String(x.command || ''))) }))
      .filter(g => g.hooks.length);
    if (!conf.hooks[ev].length) delete conf.hooks[ev];
  }
  const ajout = (ev, groupe) => { (conf.hooks[ev] = conf.hooks[ev] || []).push(groupe); };
  ajout('SessionStart', { hooks: [h('memoire.mjs'), h('projet.mjs')] });
  ajout('UserPromptSubmit', { hooks: [h('consignes.mjs'), h('verification.mjs'), h('relecture.mjs')] });
  ajout('PreToolUse', { matcher: 'Bash', hooks: [h('accord.mjs')] });
  ajout('PreToolUse', { matcher: 'Edit|Write|MultiEdit|NotebookEdit', hooks: [h('verification.mjs')] });
  ajout('PreToolUse', { matcher: 'Agent|Task', hooks: [h('relecture.mjs')] });
  ajout('PostToolUse', { matcher: 'Bash|WebSearch|WebFetch|mcp__.*', hooks: [h('verification.mjs')] });
  ajout('PostToolUse', { matcher: 'Edit|Write|MultiEdit', hooks: [h('relecture.mjs')] });
  ajout('SubagentStart', { hooks: [h('relecture.mjs')] });
  ajout('Stop', { hooks: [h('relecture.mjs')] });
  sauver(fj);
  fs.writeFileSync(fj, JSON.stringify(conf, null, 2) + '\n');
  ok('settings.json : 12 branchements (demarrage, message, accord des skills, verification, relecture)');

  rapport.push('', 'Ensuite : ouvre une nouvelle session dans l app Claude (onglet Code).', 'Aucune approbation a donner : les automatismes sont actifs dans la nouvelle session.');
  console.log(rapport.join('\n'));
} catch (err) {
  console.log(rapport.join('\n'));
  console.log('PROBLEME ' + err.message);
  process.exit(1);
}
