# La page Événements, le hub de tout ce qui se passe

**10 décembre 2026. Fiche de cadrage, en attente du oui de Yoan. Rien n'est construit.**

Remplace, pour la page publique, les sections 4 et 8.1 de `2026-08-07-page-evenements.md`. Le reste de cette fiche d'août (modes, veille, tableau de bord) n'est pas concerné.

---

## 1. Ce que Yoan a dit

> « La page événement réunit tous les événements du site. Elle n'a pas besoin d'être très longue. Juste jolie, et met en avant les dernières actus du site. »

> « Tous les événements karting iront automatiquement dedans sans action supplémentaire. Il suffit de faire un miroir de la section karting déjà existante. Ce sera la même chose pour la section voiture et stage, quand ils seront créés. »

> « Une troisième section pour les événements hors catégorie. […] Une course karting organisée dans hors catégorie mérite d'être affichée dans la page Académie, car c'est lié. Un showroom n'aura rien à faire dans karting. »

> « La première section, tout en haut, pioche automatiquement les prochains événements à venir et fait un peu office de newsletter du site. Cette même section mérite son miroir sur la page d'accueil. Le codage reste le même, seul l'affichage change. »

## 2. Ce que le visiteur verra, de haut en bas

1. **À la une.** Les prochains événements, toutes rubriques mêlées, les plus proches d'abord. Une grande carte pour le premier, de plus petites pour les suivants. Rien à saisir : la section lit la base.
2. **Karting.** Le miroir des dates de l'Académie : mêmes dates, même bouton Réserver.
3. **Voiture et stages.** Absente aujourd'hui. Elle apparaît, en miroir, le jour où la section existe ailleurs sur le site.
4. **Hors catégorie.** Challenges, courses, salons, promotions. Chaque événement a une photo, un titre, ses dates, un lieu, un texte court et un lien.

Une section sans événement à venir se masque d'elle-même.

**Sur l'accueil** : la même section « À la une », dans un habillage différent pour ne pas répéter celui de l'Académie. Même code, une variante d'affichage.

## 3. La règle qui range un événement

Chaque événement a **une rubrique** : karting, voiture, ou hors catégorie. Un événement hors catégorie peut en plus être **affiché aussi** dans une rubrique.

| Exemple | Rubrique | Affiché aussi | Où on le voit |
|---|---|---|---|
| Journée karting enfant | karting | | Événements, Académie, accueil |
| Course de karting entre amis | hors catégorie | karting | Événements, Académie, accueil |
| Showroom, salon | hors catégorie | | Événements, accueil |
| Black Friday, du 27 au 30 novembre | hors catégorie | | Événements, accueil, tant qu'elle dure |

Une rubrique de plus (voiture, groupes) est une valeur de plus, sans page ni code à écrire pour la ranger.

## 4. Ce que ça demande en base : élargir `events`

Accord de Yoan du 10 décembre (« élargir »). Aucune colonne existante détruite ni renommée.

| Colonne | Rôle |
|---|---|
| `rubrique` | karting, voiture, autre. Remplie d'office pour les lignes existantes : karting si le type contient « karting », voiture sinon |
| `aussi_sur` | liste de rubriques où l'événement s'affiche en plus (vide par défaut) |
| `date_fin` | facultative. Un événement de plusieurs jours reste « à venir » jusqu'à cette date |
| `lieu` | texte libre, quand ce n'est pas un circuit de la table `circuits` |

Le lien d'un événement hors catégorie réutilise `lien_organisateur`, le titre `type`, le texte `resume` et `description`, l'image `photo`. Chaque événement garde sa page à lui, `/evenement/<slug>`, qui existe déjà.

## 5. Ce qui change dans les outils communs

À signaler parce que d'autres pages et d'autres conversations en dépendent.

- **`dates.js`** (bloc des dates de l'Académie et de l'accueil) : il choisit aujourd'hui les dates karting par un mot cherché dans le type. Il les choisira par la rubrique, plus `aussi_sur`. Sans effet visible sur les dates existantes ; une course hors catégorie marquée karting apparaîtra sur l'Académie.
- **Le tableau de bord, Agenda** : un bouton « Hors catégorie » avec titre, dates, lieu, photo, texte, lien, et des cases « afficher aussi dans ». Les dates karting continuent de se saisir comme aujourd'hui, la rubrique se remplit seule.
- **L'assistant ChatGPT de JB** : il apprend les quatre champs, pour créer un événement hors catégorie en une phrase.
- **`index.html`** : la section « À la une » s'ajoute. À coordonner avec la conversation qui travaille l'accueil.
- **La boutique PayPal** : inchangée. Un événement hors catégorie sans prix n'a pas de bouton Réserver.

## 6. Ordre

1. Maquette cliquable de la page et de la variante d'accueil, pour trancher l'apparence. Supprimée après choix.
2. Les quatre colonnes, puis `dates.js`, contrôlé sur l'Académie : les mêmes dates avant et après.
3. La page Événements réécrite sur ce modèle. Ses textes voiture actuels (BMW, Caterham, Paul Ricard) partent.
4. L'Agenda et l'assistant.
5. La section « À la une » sur l'accueil, avec l'accord de Yoan au moment de la poser.
6. Remise de la page dans le site : sortie des pages masquées, `perimetre.js`, la route, la ligne de l'ancien site retirée de `routes.js`, la redirection dans `_redirects`.

## 7. Questions encore ouvertes

- Combien d'événements « À la une » montre-t-elle ? Proposition : 4 sur la page, 3 sur l'accueil.
- Le bouton « je viens » et le compteur de dates (docs/08, section C) restent hors de cette fiche.

## Avancement, 12 décembre 2026

Maquette validée par Yoan (« la maquette me va, construis la page »). Maquette en ligne : https://claude.ai/artifact/NQHvJZA7AfeNbtA5JGGgta, à supprimer.

- **Base** : les quatre colonnes, plus un déclencheur qui donne sa rubrique à toute date saisie sans (karting si le type le dit, voiture sinon) et des contraintes sur les valeurs (`outil-dev/migrations/2026-12-12-evenements-rubriques.sql`). Lignes existantes : 8 karting, 13 voiture.
- **Code commun** : `date-carte.js` choisit par rubrique et `aussi_sur`, dessine le lieu libre, la période et le lien d'un événement sans prix, et la vue « une ». `dates.js`, `dates-essai` et `dates-html` lisent les mêmes colonnes et gardent un événement en cours jusqu'à sa date de fin. Contrôle : mêmes dates qu'avant sur l'Académie et l'accueil, témoin cassé vu.
- **live-editor** : les photos des cartes de dates ne sont plus numérotées. Sans ça, l'ancienne vidéo de la page (`track__img-1`) remplaçait la photo de la première carte.
- **La page** réécrite (`evenements.html`, `evenements.css`) ; l'avis et la FAQ voiture sont partis. Le parcours du hub remplace les six de l'ancien calendrier (contrôle négatif fait deux fois).
- **Site d'essai** : trois événements hors catégorie marqués essai (offre, salon, course affichée aussi en karting), invisibles du public.
- Reste : l'Agenda et l'assistant (étape 4), « À la une » sur l'accueil (étape 5, accord de Yoan au moment de la poser), la remise dans le site (étape 6).
