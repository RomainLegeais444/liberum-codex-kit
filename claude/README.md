# Kit Liberum pour Claude

La version du kit Liberum pour Claude Code (onglet Code de l'app de bureau Claude). Même contenu que le kit Codex du dossier parent : 6 automatismes, un sous-agent relecteur, le skill `/nouveau-projet`, un règlement prêt à remplir.

1. L'utilisateur colle le message 1 du guide dans Claude : Claude télécharge ce dossier dans `~/.claude/kit-liberum` et suit `INSTALL-CLAUDE.md`.
2. L'utilisateur double-clique sur « Installer Liberum ».
3. Contrôle : `node verifier.mjs`.

Le kit écrit dans `~/.claude` (hooks dans `hooks/liberum/`, mémoire dans `memoire/`) et ajoute ses branchements à `settings.json` sans toucher au reste. Chaque fichier modifié est d'abord copié en `.avant-kit-<date>`.

Il faut un abonnement Claude qui inclut Claude Code (Pro ou plus).
