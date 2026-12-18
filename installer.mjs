// Installe le kit Liberum dans ~/.codex. Relancable sans risque :
// sauvegarde avant chaque ecriture, rien d'efface hors de ses propres hooks.
// Usage : node installer.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.dirname(fileURLToPath(import.meta.url));
const home = os.homedir();
const codex = path.join(home, '.codex');
const dHooks = path.join(codex, 'hooks');
const dMem = path.join(codex, 'memoire');
const date = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const rapport = [];
const ok = t => rapport.push('OK       ' + t);
const afaire = t => rapport.push('A FAIRE  ' + t);
const slash = p => p.split(path.sep).join('/');
const sauver = f => { if (fs.existsSync(f)) fs.copyFileSync(f, `${f}.avant-kit-${date}`); };

try {
  // 1. Dossiers et scripts
  fs.mkdirSync(dHooks, { recursive: true });
  fs.mkdirSync(path.join(dMem, 'etat'), { recursive: true });
  const SCRIPTS = ['memoire.mjs', 'consignes.mjs', 'projet.mjs', 'accord.mjs', 'verification.mjs', 'relecture.mjs'];
  for (const s of SCRIPTS) fs.copyFileSync(path.join(KIT, 'hooks', s), path.join(dHooks, s));
  fs.rmSync(path.join(dHooks, 'securite.mjs'), { force: true });   // ancien nom (v1.2.1 et avant)
  ok(SCRIPTS.length + ' hooks copies dans ' + slash(dHooks));

  // 1 ter. Sous-agent relecteur (petit modele, sans contexte)
  const dAgents = path.join(codex, 'agents');
  fs.mkdirSync(dAgents, { recursive: true });
  const fa = path.join(dAgents, 'relecteur.toml');
  sauver(fa);
  fs.copyFileSync(path.join(KIT, 'agents', 'relecteur.toml'), fa);
  ok('sous-agent relecteur installe dans ' + slash(fa));

  // 1 bis. Skill nouveau-projet (skill du kit, donc deja accepte)
  const dSkill = path.join(home, '.agents', 'skills', 'nouveau-projet');
  fs.cpSync(path.join(KIT, 'skills', 'nouveau-projet'), dSkill, { recursive: true });
  ok('skill $nouveau-projet installe dans ' + slash(dSkill));

  // 2. Carnet d'habitudes et liste des skills acceptes
  const hab = path.join(dMem, 'HABITUDES.md');
  if (!fs.existsSync(hab)) fs.writeFileSync(hab, '# Carnet d\'habitudes\n\n## Notes\n');
  const acc = path.join(dMem, 'skills-acceptes.txt');
  if (!fs.existsSync(acc)) fs.writeFileSync(acc, '# Skills externes acceptes par l utilisateur : une ligne "sur <source>"\n');
  ok('carnet HABITUDES.md et liste skills-acceptes.txt prets');

  // 3. hooks.json : nos hooks avec chemins complets, le reste garde
  const fj = path.join(codex, 'hooks.json');
  let conf = { hooks: {} };
  if (fs.existsSync(fj)) {
    try { conf = JSON.parse(fs.readFileSync(fj, 'utf8')); }
    catch { throw new Error('hooks.json existe mais n est pas du JSON valide : corrige-le puis relance.'); }
    conf.hooks = conf.hooks || {};
  }
  const node = process.execPath;
  const h = s => {
    const p = path.join(dHooks, s);
    return { type: 'command', command: `"${node}" "${p}"`, commandWindows: `"${slash(node)}" "${slash(p)}"` };
  };
  const nous = /[\\/]\.codex[\\/]hooks[\\/](memoire|consignes|projet|securite|accord|verification|relecture)\.mjs/;
  for (const ev of Object.keys(conf.hooks)) {
    conf.hooks[ev] = (conf.hooks[ev] || [])
      .map(g => ({ ...g, hooks: (g.hooks || []).filter(x => !nous.test(String(x.command || ''))) }))
      .filter(g => g.hooks.length);
    if (!conf.hooks[ev].length) delete conf.hooks[ev];
  }
  const ajout = (ev, groupe) => { (conf.hooks[ev] = conf.hooks[ev] || []).push(groupe); };
  ajout('SessionStart', { hooks: [h('memoire.mjs'), h('projet.mjs')] });
  ajout('PostModelRequest', { hooks: [h('memoire.mjs')] });
  ajout('UserPromptSubmit', { hooks: [h('consignes.mjs'), h('verification.mjs'), h('relecture.mjs')] });
  ajout('PreToolUse', { matcher: '^Bash$', hooks: [h('accord.mjs')] });
  ajout('PreToolUse', { matcher: '^(apply_patch|Edit|Write)$', hooks: [h('verification.mjs')] });
  ajout('PostToolUse', { matcher: '^(Bash|mcp__.*)$', hooks: [h('verification.mjs')] });
  ajout('PostToolUse', { matcher: '^(apply_patch|Edit|Write)$', hooks: [h('relecture.mjs')] });
  ajout('SubagentStart', { hooks: [h('relecture.mjs')] });
  ajout('Stop', { hooks: [h('relecture.mjs')] });
  sauver(fj);
  fs.writeFileSync(fj, JSON.stringify(conf, null, 2) + '\n');
  ok('hooks.json : 13 branchements (demarrage, reponse, message, accord des skills, verification, relecture)');

  // 4. config.toml : dossier memoire ecrivable, Context7
  const ft = path.join(codex, 'config.toml');
  let toml = fs.existsSync(ft) ? fs.readFileSync(ft, 'utf8') : '';
  let ajoutToml = '';
  if (!/^\s*\[sandbox_workspace_write\]/m.test(toml)) {
    ajoutToml += `\n[sandbox_workspace_write]\nwritable_roots = [${JSON.stringify(slash(dMem))}]\n`;
    ok('config.toml : dossier memoire autorise en ecriture');
  } else if (!toml.includes(slash(dMem)) && !toml.includes(dMem)) {
    afaire(`config.toml : ajoute ${JSON.stringify(slash(dMem))} dans writable_roots (section deja presente)`);
  } else ok('config.toml : dossier memoire deja autorise');
  if (!/^\s*\[mcp_servers\.context7\]/m.test(toml)) {
    ajoutToml += '\n[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp"]\n';
    ok('config.toml : Context7 ajoute');
  } else ok('config.toml : Context7 deja present');
  if (ajoutToml) { sauver(ft); fs.writeFileSync(ft, toml + ajoutToml); }

  rapport.push('', 'Ensuite : Parametres > Hooks > Configuration utilisateur > Tout approuver,', 'puis redemarre l app ChatGPT.');
  console.log(rapport.join('\n'));
} catch (err) {
  console.log(rapport.join('\n'));
  console.log('PROBLEME ' + err.message);
  process.exit(1);
}
