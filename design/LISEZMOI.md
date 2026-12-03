# Maquettes

Les maquettes ont été faites sur un canevas de design Claude, en ligne ici (privé, à ton compte) :
https://claude.ai/artifact/EVrj19SXB6MKYTyDYLbKcB

Ce dossier en garde une copie pour Claude Code :

- `maquettes/` : un fichier `.dc.html` par écran. C’est le format du canevas (HTML avec quelques balises
  propres : `<x-dc>`, `<sc-for>`, `<sc-if>`, des `{{trous}}` remplis par la classe `Component`).
  Ils ne s’ouvrent pas tels quels dans un navigateur : ce sont des **références visuelles et de contenu**
  pour l’implémentation, à lire comme du HTML annoté.
  - Ordinateur : `Main` (accueil et vue isométrique), `Fiche` (fiche cheval), `Planning` (équipe),
    `Plan` (configurateur, plan de la propriété), `Boxes` (attribution des boxes, interactive).
  - Mobile (390 px de large) : `Mobile-Accueil`, `Mobile-Chevaux`, `Mobile-Fiche`, `Mobile-Boxes`,
    `Mobile-Planning`, `Mobile-Plus`.
  - `canvas.json` : disposition des écrans sur le canevas.
- `portraits/` : les portraits SVG utilisés dans les maquettes (générés par `src/portrait.js`).
  Dans les maquettes, ils apparaissent sous des adresses `/_blob/…` propres au canevas : chaque
  adresse correspond à un de ces fichiers (voir `IMG` dans `generateurs/mob.js`).
- `generateurs/` : les scripts Node qui ont produit les maquettes (`node generateurs/main.js`, etc.).

Palette : vert pré `#1c4630` / `#2c6a45`, sable `#b07f3a`, bleu rosette `#1f4fd6`, rouge `#b42318`,
ambre `#985a05`, vert OK `#2a8a52`, fond panneau `#eef2ec`, filets `#dce2d9`, texte `#17201b`, secondaire `#56645b`.
Polices : Bitter (titres) et Inter (texte).
