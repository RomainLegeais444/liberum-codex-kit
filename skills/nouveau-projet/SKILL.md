---
name: nouveau-projet
description: Prépare un nouveau projet Codex dans le dossier ouvert (AGENTS.md du projet, 00-PLAN.md, MEMORY.md, SOMMAIRE.md, dossier contexte) à partir de BOITE-A-IDEES.md et des documents. À utiliser quand l'utilisateur démarre un projet ou tape $nouveau-projet. Pas pour un projet déjà préparé (AGENTS.md présent) : propose plutôt de le mettre à jour.
---

# Nouveau projet

1. Regarde le dossier ouvert. Pas de `contexte/` : crée-le. Pas de dépôt git : lance `git init`, puis crée un `.gitignore` qui contient `.env`. Pas de `BOITE-A-IDEES.md` : demande à l'utilisateur de le préparer avec ChatGPT (prompt du guide), ou propose de le créer en lui posant 5 questions sur ses idées.
2. Lis `BOITE-A-IDEES.md` et tout `contexte/`. Si une interview `$grill-me` a eu lieu dans ce chat, pars de ses réponses.
3. Pose seulement les questions qui manquent encore, une à la fois, avec 2 ou 3 choix. Pas plus de 5 questions. L'objectif et le résultat final doivent être clairs : c'est la première chose écrite dans `AGENTS.md`.
4. Crée à la racine, à partir de `modeles/` (dossier de ce skill) : `AGENTS.md` (40 lignes au plus), `00-PLAN.md`, `MEMORY.md`, `SOMMAIRE.md` (une ligne par fichier et par dossier existant).
5. Montre les 4 fichiers en résumé, une ligne chacun.
6. Termine par : « Ouvre un nouveau chat (⌘N ou Ctrl+N) et demande : quelle est mon idée prioritaire ? »
