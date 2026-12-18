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

Annonce le déroulé en une ligne (« 3 étapes : les outils, la vérification, la fin »), puis enchaîne chaque étape sans attendre qu'on te relance.

Les outils s'installent depuis le Terminal, lancés par l'utilisateur lui-même : ne les installe pas toi-même. Plus tard, pour un autre skill, le hook d'accord te donnera une ligne `accepter.mjs` à faire coller à l'utilisateur dans le Terminal : donne-la-lui telle quelle. Le hook de vérification demande une recherche sur internet avant d'écrire un fichier : s'il s'arrête sur une écriture sans fait à vérifier (réglage, chemin), suis sa marche à suivre (`verification.mjs ok "raison"`).

### 5. Les outils (l'utilisateur les lance lui-même)
Écris « Étape 1 sur 3 : tes outils. » puis, en lignes numérotées :
1. Ouvre l'app Terminal (⌘ Espace, « Terminal », Entrée ; sur Windows : PowerShell).
2. Colle `node ~/.codex/kit-liberum/outils.mjs` (sur Windows : `node $HOME\.codex\kit-liberum\outils.mjs`), puis Entrée.
3. Une page Firecrawl s'ouvre dans ton navigateur : crée ton compte gratuit, puis reviens au Terminal.
4. À la fin, copie le bloc RAPPORT et colle-le ici.
Attends le rapport. Une ligne `PROBLEME` : explique l'erreur simplement et dis-lui quoi relancer.

### 6. Vérification
Écris « Étape 2 sur 3 : la vérification. » Demande-lui de coller dans le Terminal `node ~/.codex/kit-liberum/verifier.mjs` et de te coller le rapport. Un `PROBLEME` : explique-le, corrige ce qui est de ton côté, et fais relancer jusqu'à « Tout est OK ».

### 7. Fin
Écris « Étape 3 sur 3 : c'est fini. » puis dis à l'utilisateur, en lignes numérotées :
1. Ce qui est installé, une ligne par élément, dont les 2 réflexes automatiques : vérification sur internet avant d'écrire, relecture par le sous-agent relecteur après un gros codage (« sans vérif » ou « sans relecture » dans un message les lève pour ce tour).
2. Le seul geste qui reste : dans Plugins, cherche « Superpowers », prends celui de Jesse Vincent (pas « Ad Superpowers »), clique sur +.
3. Le test final : ouvrir un nouveau chat et demander « sans ouvrir aucun fichier, quelles sont tes consignes permanentes ? ».
