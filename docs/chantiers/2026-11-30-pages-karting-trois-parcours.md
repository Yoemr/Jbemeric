# Les pages karting : trois parcours au lieu de cinq pages

30 novembre 2026. Constat de Yoan : « les pages karting enfant, adulte et groupe se ressemblent beaucoup trop. On a peut-être complexifié en faisant plusieurs pages. »

**Statut** : validé par Yoan le 30 novembre. Fait le 30 novembre :

- **Groupes** : `groupes/karting-groupes.html`, blocs `#entreprises` et `#colonies`. Les deux anciennes pages sont archivées dans `old/groupes/` (accord de Yoan) et leurs adresses renvoient vers les blocs. Les 2 textes de JB sont repris par `PAGE_ALIASES`.
- **Compétition karting** : l'ancienne page Karting adulte, renommée `academie/competition-karting.html` et réécrite pour la compétition (enfants et adultes, bouton « Demander un devis », sujet `competition` ajouté au formulaire). Publique sur décision de Yoan (« on la met en ligne car on fait un bouton devis »). Ses 18 contenus de JB, dont 4 vidéos, restent attachés par `PAGE_ALIASES` (clé `karting`) : banc visiteur identique avant et après.
- **Académie** : ancres `#enfant` et `#adulte` posées à côté des cartes (un `id` sur la carte changeait la clé de deux textes de JB, vu par le banc), carte enfant complétée, carte Compétition karting visible. La page Karting enfant est archivée dans `old/academie/`, ses adresses renvoient vers `#enfant`.
- La page Compétition automobile (`academie/competition.html`) ne change pas et reste masquée.

## 1. Le constat

Mesuré le 29 novembre sur les titres de section :

- Entreprise et Colonie : 8 sections sur 10 identiques mot pour mot.
- Enfant et Adulte : le même produit (une journée à Brignoles, 195 €), la même FAQ, le même « par où commencer ».
- L'Académie répète « Enfant ou adulte, choisissez votre journée » et « Une journée à Brignoles ».

Cinq pages pour une seule journée de karting.

## 2. Le principe retenu

Une page par **façon d'acheter**, pas par âge :

| Page | Pour qui | Comment on achète |
|---|---|---|
| **Karting** (l'Académie) | enfants dès 7 ans et adultes, découverte et loisir | une date, 195 € payés en ligne |
| **Compétition karting** | enfants et adultes qui veulent courir en kart (Yoan : « les enfants aussi peuvent faire de la compétition ») | un programme sur la saison, plus cher, sur dossier |
| **Groupes** | entreprises et colonies (Yoan : « vrai potentiel » pour les colonies) | un devis pour une date à eux |

## 3. Ce que devient chaque page

- **Académie** devient la page Karting. Elle absorbe Karting enfant et Karting adulte : deux blocs dédiés, l'un pour les parents (âges, sécurité, ce que fait l'enfant), l'autre pour les adultes (ce qu'on apprend en une journée). Le reste n'existe qu'une fois : la journée, Brignoles, les dates, JB, les avis, les vidéos, la FAQ. La progression en cinq niveaux de la page adulte passe à la Compétition.
- **Compétition** : la page actuelle (`academie/competition.html`, masquée) traite de la compétition **automobile** : voiture fournie, écurie, projets clé en main. Yoan, 30 novembre : « la compétition karting n'est pas la même que la compétition voiture, donc on ne réécrit pas ». Elle reste telle quelle. Deux possibilités, à trancher :
  - **A. Deux pages** : une page Compétition karting neuve (niveaux, saison, courses, équipement, prix, enfants et adultes), et la page automobile actuelle, inchangée. Deux publics, deux budgets, deux recherches Google distinctes (« compétition karting enfant » et « course automobile »). Recommandée.
  - **B. Une page, deux parties** : la page actuelle garde sa partie automobile et reçoit une partie karting au-dessus. Une seule adresse, mais deux discours très différents sur la même page.
- **Groupes** fusionne Entreprise et Colonie : les sections communes une fois, puis un bloc Entreprises et un bloc Colonies et centres de loisirs, aussi visible l'un que l'autre. Le formulaire demande le type de groupe.

## 4. Le référencement, la crainte de Yoan

Fusionner fait perdre des pages dédiées à « karting enfant » ou « karting colonie ». Parades :

1. Chaque page vise une intention distincte, avec son titre et sa description pour Google.
2. Dans la page, chaque public a son titre de section avec ses mots (« Karting enfant dès 7 ans », « Karting pour les colonies »), et son ancre.
3. Les anciennes adresses partent en 301 vers l'ancre exacte : `/academie/karting-enfant.html` vers `/academie.html#enfant`, `/groupes/karting-colonie.html` vers `/groupes.html#colonies`. Google transfère ce qu'il savait.
4. Si une recherche importante disparaît après coup, une page dédiée se recrée, cette fois avec un contenu vraiment différent.

## 5. Ce qu'il faut de JB

Pour la Compétition, rien ne s'écrit sans lui : niveaux, durée, nombre de courses, catégories enfants et adultes, équipement, prix. Une liste de questions lui sera envoyée.

## 6. Hors de cette fiche

Le reste de l'accueil. La phrase « Ce que propose JB » a été retirée le 30 novembre (choix 3 de Yoan : rien du tout), banc visiteur identique avant et après.
