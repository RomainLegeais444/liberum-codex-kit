import fs from 'node:fs';
import path from 'node:path';

let e = {};
try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch {}
const cwd = e.cwd || process.cwd();
const lire = (f, n) => fs.readFileSync(f, 'utf8').slice(0, n);
const out = [];

const liste = d => {
  const r = [];
  for (const x of fs.readdirSync(d, { withFileTypes: true })) {
    if (x.name.startsWith('.') || x.name === 'node_modules') continue;
    r.push(x.name);
    if (x.isDirectory() && x.name === 'contexte') {
      for (const y of fs.readdirSync(path.join(d, x.name)))
        if (!y.startsWith('.')) r.push('contexte/' + y);
    }
  }
  return r.slice(0, 80);
};

try {
  const idees = path.join(cwd, 'BOITE-A-IDEES.md');
  if (fs.existsSync(idees)) {
    out.push('Boite a idees du projet (BOITE-A-IDEES.md) :');
    out.push(lire(idees, 6000));
    out.push('Prends-la toujours en compte. Nouvelle idee dans'
      + ' la conversation : ajoute-la au fichier. Garde-le'
      + ' trie par priorite (impact fort, effort faible en'
      + ' haut), fusionne les doublons, et propose l idee'
      + ' prioritaire quand on cherche quoi faire ensuite.');
  }
  const som = path.join(cwd, 'SOMMAIRE.md');
  if (fs.existsSync(som)) {
    const txt = lire(som, 5000);
    out.push('Sommaire (SOMMAIRE.md) : pour trouver une info,');
    out.push('lis-le d abord, puis ouvre seulement le bon fichier.');
    out.push(txt);
    const neufs = liste(cwd)
      .filter(f => f !== 'SOMMAIRE.md')
      .filter(f => !txt.includes(f.split('/').pop()));
    if (neufs.length) out.push('Absents du sommaire : '
      + neufs.join(', ') + '. Ajoute-les maintenant, une'
      + ' ligne chacun : ce qu il contient, quand le lire.');
  }
} catch {}

process.stdout.write(out.join('\n'));
process.exit(0);
