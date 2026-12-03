# Écurie — jeu de gestion

Jeu de gestion d’une écurie (pension et centre équestre), dans le navigateur, avec la vraie météo de ta ville.

## Jouer

En ligne : le jeu est publié automatiquement sur GitHub Pages à chaque modification de la branche `main` (adresse dans l’onglet Settings › Pages du dépôt).

En local :


1. Installe [Node.js](https://nodejs.org) (version 18 ou plus récente).
2. Dans ce dossier : `node build.js`
3. Ouvre `dist/ecurie.html` dans ton navigateur (double-clic).

Le fichier `dist/ecurie.html` est déjà assemblé : tu peux l’ouvrir sans rien installer. La partie se sauvegarde toute seule dans le navigateur.

## Continuer avec Claude Code

Ouvre ce dossier dans un terminal, lance `claude`, et demande par exemple :
« Lis CLAUDE.md, puis ajoute l’attribution des boxes d’après la maquette design/maquettes/Boxes.dc.html. »

Pense à initialiser git dès le départ (`git init`, puis un premier commit) : chaque changement sera enregistré.

## Contenu

- `src/` : les sources du jeu (moteur, vue isométrique, portraits, interface, configurateur).
- `dist/ecurie.html` : le jeu assemblé.
- `tests/` : simulations d’un an pour vérifier l’équilibrage (`node tests/verifier.js`).
- `design/` : les maquettes des écrans (ordinateur et mobile) et leurs générateurs.
- `CLAUDE.md` : la documentation technique pour Claude Code.
