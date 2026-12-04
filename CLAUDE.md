# Jeu de gestion d’écurie — guide pour Claude Code

Jeu de gestion d’une écurie (pension et centre équestre) jouable dans le navigateur.
Réaliste avant tout : bien-être animal, bien-être des cavaliers, stocks, maladies,
météo réelle, charge de travail, finances. Toute l’interface et tous les textes sont
**en français** (tutoiement du joueur).

## Démarrer

```bash
node build.js            # assemble src/ en dist/ecurie.html (un seul fichier, aucune dépendance)
node tests/verifier.js   # simule un an pour chaque modèle d’écurie et vérifie les invariants
open dist/ecurie.html    # ou double-clic : la vraie météo (Open-Meteo) fonctionne en local
```

Aucune dépendance npm : Node 18+ suffit. `package.json` expose les mêmes commandes
(`npm run build`, `npm test`).

## Architecture

Le jeu est un fichier HTML autonome, assemblé à partir de `src/` par `build.js`
(remplacement des marqueurs `/*ENGINE*/`, `/*PORTRAIT*/`, `/*ISO*/`, `/*UI*/` et
`/*SETUP*/` dans `shell.html`).

| Fichier | Rôle | Dépend de |
|---|---|---|
| `src/engine.js` | **Moteur de simulation pur**, sans DOM. Expose `GAME`. Testable sous Node (`module.exports`). | — |
| `src/portrait.js` | Portraits de chevaux en SVG (robe, marques, gabarit). Expose `PORTRAIT`. | — |
| `src/iso.js` | Vue isométrique 2,5D animée sur `<canvas>` + éditeur de plan. Expose `ISO`. | — (reçoit `GAME` via les données) |
| `src/ui.js` | Interface de jeu : rendu, onglets, actions, graphiques, sauvegarde, météo réelle. | `GAME`, `PORTRAIT`, `ISO` |
| `src/setup.js` | Assistant de création de l’écurie (inséré dans `ui.js` au marqueur `/*SETUP*/`, partage sa portée). | idem |
| `src/shell.html` | Page, styles CSS (variables de thème clair/sombre), polices Google. | — |

### Règle d’or

**Toute la logique de jeu va dans `engine.js`**, jamais dans l’interface. L’interface lit
l’état `S` et appelle les fonctions de `GAME`. C’est ce qui permet de tester l’équilibrage
en simulant des années sous Node.

### L’état de la partie (`S`)

Objet JSON unique, sauvegardé dans `localStorage` sous la clé `ecurie-sim-v1`.
**`S.v` est le numéro de version du format** (actuellement **6**). Toute modification de la
forme de `S` doit incrémenter `S.v` dans `newGame` **et** le test `S.v!==6` dans `boot()`
(`ui.js`), et ajouter la migration correspondante dans `GAME.migrate`, sinon une ancienne sauvegarde plante au chargement. Idéalement, écrire une
migration plutôt que de repartir de zéro.

Principaux champs :
- `date` (ISO), `start`, `mode` (`accel` = temps accéléré, `reel` = un jour réel par jour de jeu), `seed` (RNG déterministe, `rnd(S)`).
- `fac` : installations — `boxes` (nombre) et `bx[]` (les boxes : `id` A1…, `big` 4 × 4 m, `pad` paddock attenant, `inf` infirmerie), `arenas[]` (taille, sol `sable|fibre|herbe`, drainage 1-3), `maneges[]`, `parcels[]` (ha, type `pre|paddock|hiver`, abri, herbe, boue, usure, ouverte), `stabs[]` (places, m², parcelle d’accès), `parking`, `clubhouse`, `obstacles`, `rond`, `water`, `works[]` (chantiers).
- `ground` : humidité du sol, eau de chaque carrière (`aw`), gel, sucres de l’herbe.
- `horses[]` : santé, moral, corps (`corp`, 52 = idéal), condition, fatigue, niveaux CSO/dressage, robe (`coat` 0-8), marques, hébergement (`box|stab|pre` + `stab`/`parcel`, et `box` = identifiant du box occupé), ration, plan de travail, soins (`care`), pathologies (`conds`), historique `hh` (90 j).
- `riders[]` (propriétaires, élèves de concours, moniteurs), `reprises[]`, `staff[]` (rôle, contrat `salarie|freelance|apprenti`, salaire ou tarif horaire, jour de repos `off`, congés, fatigue `fat`, arrêt `sick`, heures de la semaine `wh`).
- `rivals` : paires d’identifiants de chevaux qui ne s’entendent pas (voisins de box : moral en baisse, plaies).
- `me` : fatigue et arrêt du gérant, `myMax` (heures/jour acceptées), `teach` (le gérant enseigne).
- `stock`, `orders`, `market`, `ledger` (écritures comptables), `hist` (séries pour graphiques), `log` (journal), `events`/`engag`/`results` (concours), `hosted` (concours organisés), `stages`, `prospects`, `layout` (plan de la propriété, cases de 5 m).

### La journée (`GAME.endDay(S)`)

Ordre de simulation, à respecter si on ajoute un système :
1. chantiers livrés, livraisons ;
2. terrain (`groundStep`) : humidité, carrières praticables ou non ;
3. concours organisés puis concours extérieurs ;
4. sorties au pré (politique, parcelles ouvertes, météo) ;
5. parcelles : pousse de l’herbe, piétinement, boue, sucres ;
6. **charge de travail** : `dayTasks` → `allocate` (qui fait quoi, heures normales puis heures sup) ;
7. stages, reprises (limitées par les heures de moniteur, la taille de la piste, les chevaux dispo) ;
8. entraînement (sauté si les heures manquent) ;
9. alimentation et stocks ; puis par cheval : bilan énergétique, moral, **risques de pathologies avec leur cause** (`R` dans `endDay`), évolution des soins ;
10. fatigue du personnel et du gérant (arrêts, épuisement) ;
11. satisfaction des cavaliers, réputation, agios, marché du foin, historique ;
12. passage au jour suivant : clôture hebdo (heures sup, démissions), mensuel (pensions, salaires, charges, départs, élèves), prospects, calendrier des concours.

### Constantes d’équilibrage (dans `engine.js`)

- `COND` : pathologies (coût véto, durée, gravité, repos au box, mortalité sans soins).
- `CARE` : intervalles et prix des soins courants.
- `HRS` : heures par tâche (box 0,6 h/cheval/jour, reprise 1,25 h, stage 6,5 h…).
- `BASE` : tarifs de référence (pension box 520 €, stabulation 380 €, pré 290 €, travail 180 €, forfait 150 €).
- `LV` : niveaux de concours, `ARENA`/`SIZES`, `PTYPE` (capacité des parcelles), `STYPES` (stages), `INV` (investissements).
Après tout changement d’équilibrage : `node tests/verifier.js` puis les scripts de `tests/`.

### Météo

- Réelle : API Open-Meteo, sans clé (`fetchWeather` dans `ui.js`). Archives en mode accéléré (on rejoue l’année écoulée), prévisions en temps réel, géocodage pour chercher une ville.
- Simulée : `genDay` (normales mensuelles françaises ajustées par latitude/longitude, anomalies autocorrélées). Prend le relais quand la météo réelle est injoignable ou épuisée.

### Vue isométrique (`iso.js`)

- Grille de cases de 5 m, à l’échelle. `items(fac)` liste les éléments à placer, `autoLayout` place ceux qui n’ont pas de position, `mount(canvas, opts)` lance le rendu (`requestAnimationFrame`, ~30 i/s).
- Rendu : sol, parcelles (herbe, boue, neige), clôtures, carrières (flaques, obstacles), parking (voitures selon l’activité), bâtiments extrudés, arbres de saison, chevaux animés (broutent, marchent, se couchent la nuit, têtes aux portes des boxes), cavaliers en reprise, cycle jour/nuit, pluie, neige, brouillard, orage.
- Interactions : déplacement, zoom (molette, pincement), clic sur un élément ou un cheval (bulle d’info dans `ui.js`), mode « Réaménager » (glisser, pivoter, allonger les parcelles).

## Conventions

- Français partout, typographie française (espaces insécables avant `:` `;` `?` `!` dans les textes affichés quand c’est possible, guillemets « », apostrophe ’).
- Pas d’emoji dans l’interface. Icônes en SVG inline.
- Accessibilité : vrais `<button>`/`<label>`, cibles de 44 px, contraste suffisant, `aria-label` sur les boutons-icônes.
- Thème clair et sombre via `light-dark()` dans `shell.html`.
- Textes générés par l’utilisateur (noms) : toujours passés par `esc()` avant d’entrer dans du HTML.

Onglet « Options » (`TABS.options`) : thème (clair/sombre/auto, clé `ecurie-theme`), export/import de la sauvegarde et « Réinitialiser l’écurie » avec confirmation.

## État actuel

Fonctionne et testé (simulations d’un an, parcours dans un navigateur sans erreur console) :
configurateur, météo réelle/simulée, chevaux et pathologies, stocks, cavaliers et reprises,
concours (participer et organiser), stages de vacances, statuts des moniteurs, charge de travail
et planning, vue isométrique animée, portraits, graphiques, sauvegarde/export.

Points connus à reprendre :
- **Étape « Plan » du configurateur** : prévue dans les maquettes (`design/maquettes/Plan.dc.html`) mais pas encore dans `setup.js`. Aujourd’hui le plan se règle en jeu (bouton « Réaménager » sur la vue). `ISO.mount` sait déjà fonctionner en mode édition sur la configuration `D` (voir `isoCtx()` dans `ui.js`).
- **Échelle de la vue** : un pré de 4 ha est immense à côté de l’écurie (c’est la réalité). Sur mobile (≤ 600 px), la scène occupe tout l’écran d’accueil et le zoom initial est centré sur les bâtiments (option `focus` de `ISO.mount`) ; sur ordinateur la vue reste cadrée sur toute la propriété. Piste restante : mini-carte.
- Les taches de boue peuvent déborder légèrement des parcelles.
- La qualité de rendu de la vue n’a été testée qu’en Chrome.

## Feuille de route (validée pendant la conception)

Maquettes de référence dans `design/maquettes/` (voir `design/LISEZMOI.md`) :
1. ~~**Attribution des boxes**~~ — **fait** : onglet « Boxes » (`TABS.boxes`), moteur `assignBoxes`/`setBox`/`rivalNeighbors`, test `tests/boxes.js`. Reste : effet du paddock attenant (sortie sans personnel), box à louer pour concours, rivalités visibles dès la fiche cheval.
2. ~~**Version mobile web**~~ — **faite pour la navigation** (≤ 600 px) : barre du bas Accueil/Chevaux/Boxes/Équipe/Plus + « Terminer la journée » fixe (`#g-bar`, `.mbar`). Les listes sont déjà empilées (`.stack`). Reste : finitions fidèles aux maquettes `Mobile-*.dc.html` (fiche cheval, planning).
3. ~~Fiche cheval enrichie et frise « Aujourd’hui »~~ — **faits** : pastilles d’état (box, sortie, soins en retard, voisin rival, concours), « Sa semaine » (`GAME.horseWeek`) et frise du jour sur l’accueil (`GAME.todayPlan`, `timeline()` dans `ui.js`). La fiche reste une seule page à sections (pas d’onglets internes).
4. Modifier les installations en cours de partie (au-delà des investissements).
5. Idées en attente : concours sur deux jours avec location de boxes, élevage, leçons particulières, demi-pensions, couvertures l’hiver.
