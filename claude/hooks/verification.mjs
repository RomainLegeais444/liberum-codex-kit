// Hook "verification" : Claude verifie sur internet avant d'ecrire un fichier.
// UserPromptSubmit : rappelle la regle et note le debut du tour.
// PostToolUse      : note qu'une verification a eu lieu (recherche web, Firecrawl,
//                    Context7, curl, Playwright, ou "verification.mjs ok <raison>").
// PreToolUse       : refuse l'ecriture d'un fichier (Edit, Write) tant que le
//                    tour n'a pas de verification.
// Fichiers de suivi (plan, memoire, sommaire, idees, CLAUDE.md) : jamais bloques.
// Le message de l'utilisateur contient "sans verif" : le tour n'est pas bloque.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const mem = path.join(os.homedir(), '.claude', 'memoire');
const dEtat = path.join(mem, 'etat');

// Appel manuel : node verification.mjs ok "raison" (journalise, puis PostToolUse valide le tour)
if (process.argv[2] === 'ok') {
  fs.mkdirSync(mem, { recursive: true });
  const raison = process.argv.slice(3).join(' ').trim() || '(sans raison)';
  fs.appendFileSync(path.join(mem, 'verifications.log'), `${new Date().toISOString()} rien a verifier : ${raison}\n`);
  console.log('Note : tour marque comme verifie (' + raison + ').');
  process.exit(0);
}

let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const ev = e.hook_event_name || '';
const sid = String(e.session_id || 'sans-session').replace(/[^\w.-]/g, '_');
const tour = String(e.turn_id || '');
const fEtat = path.join(dEtat, `verif-${sid}.json`);
const lireEtat = () => { try { return JSON.parse(fs.readFileSync(fEtat, 'utf8')); } catch { return {}; } };
const ecrireEtat = x => { fs.mkdirSync(dEtat, { recursive: true }); fs.writeFileSync(fEtat, JSON.stringify(x)); };
const reglages = (() => { try { return JSON.parse(fs.readFileSync(path.join(mem, 'reglages.json'), 'utf8')); } catch { return {}; } })();
if (reglages.verification === false) process.exit(0);

const cmd = String((e.tool_input && e.tool_input.command) || '');
const VERIF_BASH = /(\bfirecrawl\b|\bctx7\b|\bplaywright-cli\b|\bcurl\b[^|;&]*https?:\/\/|\bwget\s+\S*https?:\/\/|verification\.mjs\s+ok\b)/i;
const VERIF_MCP = /^mcp__.*(context7|firecrawl|fetch|search|browser|playwright|docs)/i;
const SUIVI = /(^|[\\/])(00-PLAN\.md|MEMORY\.md|SOMMAIRE\.md|BOITE-A-IDEES\.md|CLAUDE\.md|HABITUDES\.md|audits\.txt|skills-acceptes\.txt|verifications\.log)$/i;

if (ev === 'UserPromptSubmit') {
  let taille = 0;
  try { if (e.transcript_path) taille = fs.statSync(e.transcript_path).size; } catch {}
  ecrireEtat({ tour, ok: /sans\s+v[eé]rif/i.test(String(e.prompt || '')), depuis: taille });
  console.log('Regle : avant d ecrire un fichier ou d affirmer un fait (version, prix, syntaxe, limite, date), '
    + 'verifie-le sur internet (firecrawl search, Context7, recherche web) et cite la source.');
  process.exit(0);
}

if (ev === 'PostToolUse') {
  const outil = String(e.tool_name || '');
  if ((outil === 'Bash' && VERIF_BASH.test(cmd)) || VERIF_MCP.test(outil) || /^(WebSearch|WebFetch)$/.test(outil)) {
    const s = lireEtat();
    ecrireEtat({ ...s, tour: tour || s.tour, ok: true });
  }
  process.exit(0);
}

if (ev === 'PreToolUse') {
  const ti = e.tool_input || {};
  const fichiers = [ti.file_path || ti.notebook_path || ''].filter(Boolean);
  if (fichiers.length && fichiers.every(f => SUIVI.test(f))) process.exit(0);
  const s = lireEtat();
  if (s.ok && (!tour || !s.tour || s.tour === tour)) process.exit(0);
  // Recherche web integree : invisible pour les hooks, cherchee dans l'historique du tour.
  try {
    if (e.transcript_path) {
      const fd = fs.openSync(e.transcript_path, 'r');
      const taille = fs.fstatSync(fd).size;
      const debut = Math.min(s.depuis || 0, taille);
      const buf = Buffer.alloc(Math.min(taille - debut, 4e6));
      fs.readSync(fd, buf, 0, buf.length, taille - buf.length);
      fs.closeSync(fd);
      if (/"name"\s*:\s*"(WebSearch|WebFetch)"/.test(buf.toString('utf8'))) { ecrireEtat({ ...s, tour, ok: true }); process.exit(0); }
    }
  } catch {}
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: [
        'Ecriture bloquee : aucune verification sur internet dans ce tour.',
        '1. Verifie les faits, versions, syntaxes ou prix que tu vas ecrire :',
        '   une recherche web, firecrawl search "...", ou Context7. Cite la source.',
        '2. Puis relance exactement la meme ecriture.',
        'Rien de verifiable (texte personnel, renommage, mise en page) : lance',
        '   node ~/.claude/hooks/liberum/verification.mjs ok "<raison en 5 mots>"',
        '   puis relance l ecriture. La raison est notee pour l utilisateur.',
      ].join('\n'),
    },
  }));
}
process.exit(0);
