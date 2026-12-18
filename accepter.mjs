// Accepte un skill externe : l'utilisateur lance lui-meme, dans le Terminal,
//   node ~/.codex/kit-liberum/accepter.mjs <source>
// Codex peut ensuite l'installer (le hook accord le laisse passer).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const source = process.argv.slice(2).join(' ').trim();
if (!source) { console.log('Indique le skill a accepter, par exemple : node ~/.codex/kit-liberum/accepter.mjs auteur/skill'); process.exit(1); }
const dMem = path.join(os.homedir(), '.codex', 'memoire');
fs.mkdirSync(dMem, { recursive: true });
const liste = path.join(dMem, 'skills-acceptes.txt');
const actuel = fs.existsSync(liste) ? fs.readFileSync(liste, 'utf8') : '# Skills externes acceptes par l utilisateur : une ligne "sur <source>"\n';
if (!actuel.split('\n').includes('sur ' + source)) fs.writeFileSync(liste, actuel + 'sur ' + source + '\n');
console.log('OK        ' + source + ' accepte. Dis a Codex : « c est accepte, relance l installation ».');
