import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const home = os.homedir();
const etat = path.join(home, '.claude', 'memoire', 'etat');
const lire = (f, n) => fs.existsSync(f)
  ? fs.readFileSync(f, 'utf8').slice(0, n) : '';
let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const cwd = e.cwd || process.cwd();
const out = [];

try {
  if (e.hook_event_name === 'PostModelRequest') {
    const t = e.token_usage && e.token_usage.input_tokens;
    if (typeof t === 'number') {
      fs.mkdirSync(etat, { recursive: true });
      const sf = path.join(etat, (e.session_id || 'x') + '.json');
      const a = fs.existsSync(sf) ? JSON.parse(lire(sf)) : {};
      a.tokens = t;
      a.model = e.model || '';
      fs.writeFileSync(sf, JSON.stringify(a));
    }
  }
  if (e.hook_event_name === 'SessionStart') {
    const plan = path.join(cwd, '00-PLAN.md');
    const mem = path.join(cwd, 'MEMORY.md');
    const hab = path.join(home, '.claude', 'memoire', 'HABITUDES.md');
    if (fs.existsSync(plan)) {
      out.push('Etat du projet (00-PLAN.md), pars de la :');
      out.push(lire(plan, 6000));
    }
    if (fs.existsSync(mem)) {
      out.push('MEMORY.md du projet :\n' + lire(mem, 4000));
      if (Date.now() - fs.statSync(mem).mtimeMs > 864e5)
        out.push('MEMORY.md a plus de 24 h : condense-le'
          + ' (faits durables, decisions, preferences,'
          + ' 60 lignes au plus).');
    }
    if (fs.existsSync(hab)) {
      out.push('Habitudes de l utilisateur, adapte-toi :');
      out.push(lire(hab, 3000));
    }
  }
} catch {}

process.stdout.write(out.join('\n'));
process.exit(0);
