# Installation du kit Liberum (consignes pour Codex)

Tu installes le kit pour un utilisateur qui ne code pas. Parle-lui en français, tutoie-le, explique chaque action en une phrase simple avant de la faire, et montre le résultat après.

Règles, pendant toute l'installation :
1. N'utilise jamais `sudo`, jamais `curl … | sh` ni `| bash`.
2. Tu écris seulement dans `~/.codex`, `~/.agents`, `~/.local` et le dossier global de npm. Pour tout autre endroit, demande d'abord.
3. Une étape échoue : lis l'erreur, corrige la cause, réessaie une fois. Échoue encore : arrête-toi, montre l'erreur et explique-la simplement.
4. Ne passe à l'étape suivante que si la précédente est réussie.
5. C'est toi qui mènes jusqu'au bout : l'utilisateur ne sait pas ce qui vient après. Au départ, annonce le déroulé en une ligne (« 4 étapes : Node, le kit, ton règlement, les automatismes »). Après chaque étape, écris « Étape X sur 4 faite. Maintenant : … » et enchaîne tout de suite, sans attendre qu'on te relance.
6. Quand tu attends l'utilisateur, dis exactement quoi faire et ce qu'il doit te répondre (« colle le rapport ici », « écris valide »). Dès qu'il répond, reprends à l'étape suivante.

Le kit est dans le dossier où se trouve ce fichier ; on l'appelle `KIT` ci-dessous.

## Partie 1 : la base

### 1. Node.js
Lance `node --version`.
1. Version 20 ou plus : passe à l'étape 2.
2. Absent ou plus ancien : installe la version LTS sans mot de passe administrateur.
   1. Mac et Linux : télécharge l'archive officielle depuis `https://nodejs.org/dist/latest-v24.x/` (bonne architecture : `arm64` sur Mac Apple, `x64` sinon), décompresse-la dans `~/.local/node`, ajoute `~/.local/node/bin` au PATH dans `~/.zshrc` (ou `~/.bashrc`).
   2. Windows : télécharge l'archive `.zip` officielle depuis la même adresse, décompresse-la dans `%LOCALAPPDATA%\node`, ajoute ce dossier au PATH de l'utilisateur (pas du système).
   3. Vérifie avec le chemin complet de `node`, puis relance `node --version`.

### 2. Le kit (l'utilisateur le lance lui-même)
L'installeur règle la configuration de Codex : c'est l'utilisateur qui le lance, pas toi. Dis-lui, en lignes numérotées :
1. Ouvre l'app Terminal (⌘ Espace, « Terminal », Entrée ; sur Windows : PowerShell).
2. Colle `node ~/.codex/kit-liberum/installer.mjs` (sur Windows : `node $HOME\.codex\kit-liberum\installer.mjs`), puis Entrée.
3. Copie tout le rapport et colle-le ici.
Attends le rapport. Une ligne `A FAIRE` : explique-lui quoi changer, dans quel fichier. Une ligne `PROBLEME` : explique l'erreur simplement.

### 3. Le règlement (AGENTS.md global)
1. Lis `KIT/modeles/AGENTS-global.md`. Tout est déjà écrit, sauf son identité et ses activités.
2. Pose seulement 2 questions, une à la fois :
   1. « Qui es-tu, en une phrase ? »
   2. « Quelles sont tes activités (tu peux en avoir plusieurs), et que veux-tu faire avec Codex ? »
3. Remplis les `[crochets]` avec ses réponses. Une activité de plus ou de moins : adapte la ligne.
4. Montre le fichier complet, exactement tel qu'il sera enregistré, puis demande : « Je l'enregistre tel quel, ou tu veux changer quelque chose ? »
5. Il demande un changement : fais-le et remontre le fichier entier. Il valide : enregistre-le dans `~/.codex/AGENTS.md`. Un fichier existe déjà : fusionne, ne supprime rien sans le dire.
6. Dis-lui en une phrase : « Le reste se met à jour tout seul : ton plan, ta mémoire, ton sommaire, et une règle de plus à chaque correction. »

### 4. Les automatismes (dernière étape de la partie 1)
Écris « Étape 4 sur 4 : tes automatismes. C'est toi qui dis oui, je ne peux pas le faire à ta place. », puis, en lignes numérotées :
1. Ouvre les Paramètres de l'app (⌘ virgule).
2. Dans la colonne de gauche, partie Programmation, clique sur Hooks.
3. Clique sur Configuration utilisateur.
4. Clique sur Tout approuver. Tous les interrupteurs passent au bleu.
5. Quitte complètement l'app ChatGPT (⌘ Q) et rouvre-la.
6. Ouvre un nouveau chat dans ton projet et colle le message 2 du guide.
Termine par : « Partie 1 finie. Écris-moi "c'est fait" si tu bloques sur un de ces gestes. »

## Partie 2 : les outils et la vérification

Les hooks tournent maintenant. Le hook de vérification bloque l'écriture d'un fichier tant que tu n'as rien vérifié sur internet dans le tour : pendant l'installation, s'il bloque une écriture sans fait à vérifier (réglage, chemin), suis sa marche à suivre (`verification.mjs ok "raison"`). Le hook d'accord met en pause l'installation d'un skill externe tant que l'utilisateur ne l'a pas accepté : suis la marche à suivre qu'il te donne (résumé des fichiers, accord de l'utilisateur, ligne dans `~/.codex/memoire/audits.txt`), puis relance la commande.

### 5. grill-me (questions avant un projet flou)
`npx skills add mattpocock/skills --skill grill-me -a codex -g`. Choisis l'option par défaut si on te pose une question. Vérifie qu'il est dans `~/.agents/skills`.

### 6. Playwright (ouvrir un site, cliquer, faire une capture)
1. `npm install -g @playwright/cli@latest`. Erreur de droits : règle le préfixe npm sur `~/.npm-global`, ajoute son dossier `bin` au PATH, réessaie, sans `sudo`.
2. `playwright-cli install --skills=agents --global`.

### 7. Firecrawl (chercher et lire sur internet)
`npx -y firecrawl-cli@latest init --all --browser`. Une page s'ouvre : dis à l'utilisateur de créer son compte gratuit lui-même, et attends qu'il écrive « c'est fait ». Ne remplis jamais un formulaire de compte à sa place.

### 8. Vérification
Demande à l'utilisateur de lancer dans le Terminal `node ~/.codex/kit-liberum/verifier.mjs` et de te coller le rapport. Un `PROBLEME` : corrige-le et relance jusqu'à « Tout est OK ».

### 9. Fin
Dis à l'utilisateur, en lignes numérotées :
1. Ce qui est installé, une ligne par élément, dont les 2 réflexes automatiques : vérification sur internet avant d'écrire, relecture par le sous-agent relecteur après un gros codage (« sans vérif » ou « sans relecture » dans un message les lève pour ce tour).
2. Le seul geste qui reste : dans Plugins, cherche « Superpowers », prends celui de Jesse Vincent (pas « Ad Superpowers »), clique sur +.
3. Le test final : ouvrir un nouveau chat et demander « sans ouvrir aucun fichier, quelles sont tes consignes permanentes ? ».
