# Le tableau de bord devient une application

5 décembre 2026. Demande de Yoan : « On ne peut pas empiler les onglets comme ça. Il nous faut des systèmes intelligents, ergonomiques, et cette partie devrait ressembler à une application. » Exemple donné : les tarifs devaient s'intégrer à l'édition d'une date au lieu d'avoir leur onglet ; et des modèles déjà remplis (par circuit, avec d'autres options) pour faire gagner du temps à JB. À valider avant tout code.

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
