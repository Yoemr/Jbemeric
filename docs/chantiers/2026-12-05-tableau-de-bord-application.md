# Le tableau de bord devient une application

5 décembre 2026. Demande de Yoan : « On ne peut pas empiler les onglets comme ça. Il nous faut des systèmes intelligents, ergonomiques, et cette partie devrait ressembler à une application. » Exemple donné : les tarifs devaient s'intégrer à l'édition d'une date au lieu d'avoir leur onglet ; et des modèles déjà remplis (par circuit, avec d'autres options) pour faire gagner du temps à JB. Validée par Yoan (« fais tout »).

## Le constat

Neuf onglets, un par table de la base : Formules, Tarifs, Dates karting, Circuits, Réservations, Bons cadeaux, Messages, FAQ, Avis. C'est l'organisation de la base de données. JB, lui, pense en tâches : « je crée une date », « qui vient samedi ? », « qui m'a écrit ? ». Chaque nouvelle fonction a ajouté un onglet ; la quatrième de la semaine (Tarifs) rend le défaut évident.

## La proposition : quatre espaces au lieu de neuf onglets

Une barre en bas de l'écran sur téléphone, à gauche sur ordinateur, comme une application. Quatre entrées, pas plus :

1. **Aujourd'hui** (l'écran d'ouverture). Ce qui demande JB maintenant, en cartes : messages sans réponse, nouvelles réservations, prochaines dates et leur remplissage (« Samedi 22, Brignoles : 4 inscrits sur 6 »), tâches de Yoan. Chaque carte s'ouvre d'un clic sur l'action. Rien à faire : l'écran le dit.
2. **Agenda**. Les dates, en liste par mois (et en calendrier plus tard). Une date s'ouvre sur **une seule fiche** : quand, où, formule, prix, places, photo, texte, **et ses inscrits** (les réservations de cette date, sans changer d'onglet). Le prix se règle ici (c'est là que le calcul des tarifs viendra, quand JB aura tranché).
3. **Clients**. Les personnes, avec tout ce qui les concerne au même endroit : messages et réponses, réservations, bons cadeaux. On cherche un nom, on voit son histoire.
4. **Réglages**. Ce qui change rarement : modèles de dates, formules, circuits, FAQ, avis, tarifs.

Les onglets actuels ne disparaissent pas d'un coup : leur contenu est rangé dans ces quatre espaces. Le code commun (`gestion.js`, ses listes, ses formulaires) sert toujours ; seule l'organisation change.

## Les modèles de dates

Créer une date aujourd'hui : choisir la formule, le circuit, taper le prix, les places, les horaires, la photo, le texte. Avec un modèle : **choisir le modèle, choisir le jour, c'est fini.**

- Un modèle = un nom (« Brignoles, enfants, la journée »), une formule, un circuit, un prix, des places, des horaires, une photo, un résumé et un texte.
- Par circuit d'abord, comme le propose Yoan ; d'autres options possibles dans le même modèle : enfant ou adulte, journée ou demi-journée, saison (été, vacances scolaires), second moniteur.
- « Créer plusieurs dates » : un modèle et plusieurs jours cochés sur un calendrier (les six dates du Rove d'un coup).
- Une date créée depuis un modèle reste modifiable une par une ; **changer un modèle ne touche jamais aux dates déjà créées** (le prix d'une date déjà en vente ne bouge pas).
- L'assistant ChatGPT de JB s'en sert aussi : « mets trois journées enfants à Brignoles en février » (même règle de parité, D-227).

## Ce que Yoan verra

À l'ouverture du tableau de bord : l'écran « Aujourd'hui » avec ses cartes, et quatre boutons au lieu de neuf onglets. Dans Agenda, une date s'ouvre avec ses inscrits. « Nouvelle date » propose les modèles. Sur téléphone, la même chose, en plein écran, avec les boutons en bas.

## Ordre proposé

1. Les modèles de dates (le gain de temps immédiat pour JB), dans l'onglet actuel des dates.
2. La fiche d'une date avec ses inscrits.
3. L'écran Aujourd'hui.
4. La nouvelle navigation à quatre espaces, puis Clients.

Chaque étape passe par le site d'essai, et ne part en ligne que validée.

## Question pour Yoan

Le découpage en quatre espaces et l'ordre te vont-ils ? Le nom « Aujourd'hui » peut devenir « Accueil » ou autre.

## Construit le 5 décembre 2026 (site d'essai)

- **Le moteur** (`assets/js/gestion.js`) : `JBE.espace()` déclare un espace ; un onglet dit le sien (`espace`, Réglages par défaut) ; la barre des espaces (`#g-espaces`) est en haut sur ordinateur, fixe en bas sur téléphone ; les onglets d'un espace n'apparaissent que s'il en a plusieurs ; un onglet peut dessiner un écran libre (`rendre`) au lieu d'un tableau ; le tableau de bord s'ouvre toujours sur Aujourd'hui (sauf adresse précise). `JBE.ouvrir(cle)` ouvre un onglet où qu'il soit rangé. `formulaire()` accepte `apres` (un morceau libre sous les champs).
- **Les espaces** (`gestion-vocabulaire.js`) : Aujourd'hui, Agenda, Clients, Réglages. Les listes de formules, de circuits et de statuts sont partagées (`JBE_VOCABULAIRE.FORMULES`, `CIRCUITS`, `STATUTS_DATE`).
- **Aujourd'hui** (`gestion-aujourdhui.js`) : cartes des messages sans réponse, des réservations de la semaine, des prochaines dates avec leur remplissage, des tâches de Yoan, des bons cadeaux à utiliser ; chaque carte mène à son onglet.
- **Agenda** (`gestion-dates-karting.js`) : « Nouvelle date » propose les modèles et un ou plusieurs jours (le jour suivant proposé une semaine plus tard) ; « Sans modèle » garde le formulaire complet ; « Ouvrir » montre la date et ses inscrits ; « En faire un modèle » ; « Supprimer » seulement sans inscrit.
- **Modèles** (`gestion-modeles.js`, table `modeles_dates`, migration `2026-12-05-modeles-dates.sql`) : premier modèle « Brignoles, enfants, la journée » (195 €, 6 places, comme la date du 22 décembre). Une date reçoit une copie : changer un modèle ne touche à aucune date.
- **Clients** (`gestion-clients.js`) : messages, réservations et bons regroupés par adresse mail (casse ignorée), recherche, fiche avec l'histoire ; Messages, Réservations et Bons cadeaux sont les autres onglets de l'espace.
- **Assistant** : table `modeles` (lire, créer, modifier ; prix confirmé) ; une date créée avec `modele_id` reprend le modèle. Vérifié sur le site d'essai (lecture, demande de confirmation à 195 €, rien créé).
- **Vérifié** : parcours « les onglets » (quatre espaces, ouverture sur Aujourd'hui), « une date créée depuis un modèle sur deux jours » (contrôle négatif fait : un prix non recopié est vu), « la fiche d'une date montre ses inscrits », « Clients regroupe » ; tous les parcours passent ; captures ordinateur et téléphone.
- **Pas encore** : un calendrier visuel dans l'Agenda ; les tarifs dans la fiche d'une date (en attente de JB).

## Deuxième passe : le calendrier, 5 décembre 2026

Yoan : « Y a du mieux mais c'est toujours insuffisant », puis « tous les points, fais la maquette », puis « continue de t'autocritiquer et d'améliorer, pars du principe que mon père a 65 ans ». Maquette cliquable publiée (artifact « Agenda de JB », version 2 : Aujourd'hui, calendrier, écran d'un stage, prix, écriture aux familles, annulation de chaque action).

Construit dans le vrai tableau de bord (`assets/js/gestion-agenda.js`, premier onglet de l'Agenda, « Calendrier ») :
- le mois en grand, chaque stage écrit dans sa case (« 4 enfants, Brignoles »), vert quand il est complet, en pointillés quand il est retiré du site ; sur téléphone, le mois en petit puis la liste du mois en grosses lignes ;
- toucher un stage : le jour en toutes lettres, trois grands chiffres (enfants, prix, déjà payé), la jauge, les enfants inscrits, et cinq gros boutons : « Le même, une semaine après », « Changer le prix » (gros − et +, et la phrase qui rassure sur les familles déjà inscrites), « Fermer les inscriptions » / « Rouvrir, une place de plus », « Retirer du site » / « Remettre », « Tout modifier » (le formulaire complet) ;
- toucher un jour libre : les modèles, un geste et le stage existe ;
- **toute action se défait** : un bandeau « Annuler » reste six secondes (une création s'annule seulement si personne ne s'est inscrit entre-temps) ;
- texte de 18 pixels, boutons d'au moins 60 pixels, les mots du métier (« stage », « enfants », « retiré du site ») ;
- l'ancienne liste devient l'onglet « Liste » (recherche, filtres, formulaire complet).
- Vérifié : parcours « Calendrier : créer depuis un modèle, retirer du site, annuler » (contrôle négatif fait : une annulation qui remet la mauvaise valeur est vue) ; tous les parcours du tableau de bord passent ; captures ordinateur et téléphone.
- Pas encore : la même passe sur Aujourd'hui, Clients et Réglages.

## Troisième passe, 6 décembre 2026

- **Écrire aux familles** (D-233) : bouton dans l'écran d'un stage qui a des inscrits ; texte libre, aperçu du mail final, envoi un par famille. Serveur : `ecrireAuxFamilles` dans `_messages.js`, actions `familles-apercu` et `familles-envoyer` de `message-repondre`, route assistant `POST stages/{id}/familles`, outil `ecrire_aux_familles`. Appel commun des fonctions du site depuis le tableau de bord : `JBE.fonction(nom, corps)`.
- **Thème clair** (D-234), à la demande de JB.
- Vérifié : parcours « Calendrier : écrire aux familles, aperçu puis envoi » (contrôle négatif fait : un envoi qui part avant l'aperçu est vu) ; fonction serveur seule, Brevo simulé (deux enfants d'une famille : un mail ; site d'essai : un seul mail vers Yoan) ; tous les parcours du tableau de bord passent ; captures ordinateur et téléphone.

## Quatrième passe, 6 décembre 2026 : Aujourd'hui, Clients, lisibilité

- **Aujourd'hui** : chaque ligne est un bouton qui ouvre la chose elle-même (le message, le jour du stage dans le Calendrier, les bons), par les adresses précises (`data-aller` et `data-detail`, gérés une fois dans `gestion.js`).
- **Clients** : la fiche d'une personne montre son téléphone et son adresse en grand, avec « Appeler », « Écrire un mail » et « Répondre à son message » ; chaque ligne de son histoire ouvre la chose.
- **Lisibilité** : base à 17 pixels, chaque petite taille du tableau de bord montée d'un cran (41 règles), recherche à 16 pixels.
- Vérifié : parcours « une ligne ouvre la chose » (contrôle négatif fait : une ligne qui perd son détail est vue) ; tous les parcours du tableau de bord passent ; captures ordinateur et téléphone.
- **Listes sur téléphone** (Messages, Réservations, Bons, Réglages) : chaque ligne devient une carte, toutes ses colonnes sous leur titre (`data-l` posé par `gestion.js`), boutons Modifier et Supprimer de 44 pixels ; sur ordinateur, titres de colonnes et boutons agrandis ; les sous-onglets ne se cassent plus. Parcours « téléphone : une ligne de liste montre toutes ses colonnes » (contrôle négatif fait : une colonne cachée est vue).
- **Formulaires** : seul le milieu de la fenêtre défile (`g-modale-defile`), la tête et les boutons Annuler et Enregistrer restent visibles, plus aucun champ visible sous les boutons ; titres de champs en lettres normales de 17 pixels.
- **Fin de passe** : un tableau rangé dans une cellule (barème des Tarifs) reste un tableau sur téléphone ; les champs vides ne s'affichent plus dans les cartes ; prix proposés du barème en bleu (le jaune était illisible sur blanc) ; dernières tailles en dur des scripts agrandies. Toutes les listes, Réglages compris, regardées sur ordinateur et téléphone.
