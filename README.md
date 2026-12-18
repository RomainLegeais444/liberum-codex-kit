# Kit Codex Liberum

Le kit qui configure Codex pour quelqu'un qui ne code pas. Tu colles un prompt dans Codex, il installe tout lui-même et te pose seulement les questions qui te concernent.

Il fait partie de la formation « Les bases de Codex » de Liberum Studio. Le guide PDF donne les prompts à coller.

## Ce qu'il installe

| Élément | Rôle |
|---|---|
| `hooks/memoire.mjs` | Au démarrage : redonne à Codex le plan, la mémoire du projet et ton carnet d'habitudes. Note le remplissage du chat. |
| `hooks/consignes.mjs` | À chaque message : tes consignes permanentes, et l'alerte vers 80 % de la fenêtre de contexte. |
| `hooks/projet.mjs` | Au démarrage : la boîte à idées à trier, le sommaire, les fichiers absents du sommaire. |
| `hooks/accord.mjs` | Avant chaque commande : met en pause l'installation d'un skill externe tant que tu ne l'as pas accepté, après un résumé de ce qu'il fait. |
| `Installer Liberum` (.command, .cmd sur PC) | Double-clic : installe le kit, les outils et lance la vérification, puis copie le rapport à coller dans Codex. |
| `tout-installer.mjs` | Ce que lance le double-clic : installeur, outils, vérification. |
| `outils.mjs` | Installe grill-me, Playwright et Firecrawl. |
| `accepter.mjs` | Secours : accepte un skill depuis le Terminal. D'habitude, il suffit d'écrire « j'accepte auteur/skill » dans Codex. |
| `hooks/verification.mjs` | Avant d'écrire un fichier : bloque tant que Codex n'a rien vérifié sur internet dans le tour (Firecrawl, Context7, recherche web). Fichiers de suivi jamais bloqués ; « sans vérif » dans ton message lève la règle pour ce tour. |
| `hooks/relecture.mjs` | En fin de tour, après un codage important (40 lignes ou 3 fichiers de code) : Codex fait relire le code par le sous-agent `relecteur`, sans l'historique. « sans relecture » dans ton message la saute. |
| `agents/relecteur.toml` | Le sous-agent relecteur : modèle léger `gpt-6-luna`, effort élevé, ne modifie rien, rend les défauts classés. |
| `skills/nouveau-projet` | `$nouveau-projet` prépare un projet : AGENTS.md, plan, mémoire, sommaire. |
| `modeles/AGENTS-global.md` | Le modèle de ton règlement, rempli avec toi par Codex. |

## Réglages

Facultatif, dans `~/.codex/memoire/reglages.json` :

```json
{ "verification": true, "relecture": true, "relecture_lignes": 40, "relecture_fichiers": 3 }
```

Quand Codex lève la vérification faute de fait à vérifier, il note sa raison dans `~/.codex/memoire/verifications.log`.

## Ce que le kit touche

1. Tout reste sur ton ordinateur, dans `~/.codex` et `~/.agents`. Le kit n'envoie rien sur internet.
2. `installer.mjs` sauvegarde `hooks.json` et `config.toml` avant de les modifier (fichiers `.avant-kit-<date>`), et ne touche pas aux hooks qui ne sont pas les siens.
3. Codex ne lance aucun hook avant que tu l'approuves : Paramètres, Hooks, Configuration utilisateur, Tout approuver.
4. Installe toujours une version précise (un tag, par exemple `v1.2.6`), jamais la branche en cours.

## Installation

Dans le guide : prompt 1, puis prompt 2. À la main, pour une personne à l'aise :

```bash
node installer.mjs
node verifier.mjs
```

Relancer `installer.mjs` après une mise à jour du kit ou de Node.js est sans risque : il remplace ses propres hooks et garde le reste.

## Désinstaller

Supprime les entrées du kit dans `~/.codex/hooks.json` (celles qui pointent vers `~/.codex/hooks/`, ou remets la sauvegarde `.avant-kit-<date>`), le dossier `~/.codex/hooks`, `~/.codex/agents/relecteur.toml` et `~/.agents/skills/nouveau-projet`.
