# Académie : formateur et forfaits, niveaux et journée

5 décembre 2026. Maquettes choisies par Yoan dans le canevas Design (https://claude.ai/artifact/8wfbYs9fzyVpFPHkn9U79A), page « Académie : formateur et journée », planches `FormateurB` et `JourneeC`. À valider par Yoan avant tout code.

## Ce que Yoan verra à la fin

Sur ordinateur, page Académie, sous le haut de page :

1. **Un écran « formateur et forfaits ».** À gauche, sur fond blanc : « Enfant ou adulte, choisissez votre journée » et les deux forfaits côte à côte, en cartes bleu marine de même taille, sans prix, boutons alignés en pied de carte. À droite, sur fond sombre bord à bord : photo du podium 1991, médaillon de JB au micro, nom, citation, paragraphe « Depuis 1989, l'Académie a formé… », palmarès en deux colonnes, bouton jaune aligné sur ceux des cartes.
2. **Un écran « niveaux et journée ».** À gauche, sur fond sombre : les cinq niveaux avec leur jauge. À droite, sur fond blanc : la journée sur un fil jaune, photos alternées.

Les deux blocs de la page actuelle qu'ils remplacent disparaissent : les trois voies avec la progression, le déroulé seul, et le grand bloc formateur et palmarès plus bas.

**Prix retiré du haut de la page** : le bouton du haut de page devient « Réserver une journée », la barre fixe du bas devient « Une journée de karting, repas compris ». Les dates à venir gardent leur prix, chacune le sien.

## Sur téléphone

Pas de maquette. Les deux moitiés de chaque écran s'empilent : forfaits puis formateur, niveaux puis journée. Les cartes passent l'une sous l'autre, la journée garde son fil avec la photo au-dessus du texte. Le « un seul écran » ne vaut que sur ordinateur.

## Les textes

- Aucun texte réécrit, sauf : « Trente-sept saisons plus tard » devient « Depuis 1989 » (accord de Yoan du 5 décembre).
- Le long point sur les parents (spectateurs ou association Promotion Sport Auto) passe derrière « + Les parents pendant la journée », replié par défaut.
- **Textes de JB en base** : chaque texte gardé conserve son élément et son identifiant, pour que le live-editor retrouve ce que JB a saisi. Contrôle par `outil-dev/visiteur.js` avant et après : la liste des textes remplacés par la base doit rester la même. Plan des textes de l'assistant relancé (`outil-dev/plan-textes.js`).

## Le texte partagé (accord de Yoan du 5 décembre)

Le palmarès est déjà relié à la page Palmarès (`palmares-une.js`, depuis le 6 novembre). Reste le paragraphe repris de la page Compétition karting, et si Yoan le veut la citation, le nom et la ligne sous le nom.

Principe : un attribut sur l'élément donne une clé commune (par exemple `formateur-recit`). Le live-editor range ce texte sous cette clé, et non sous la page. JB le corrige sur une page, l'autre suit. Le mécanisme est général et servira à tout texte répété. Avant de l'écrire : lecture de la façon dont le live-editor range et relit les clés, pour reprendre sans perte ce qui existe déjà en base sous les clés de chaque page.

## Ordre

1. Le texte partagé dans le live-editor, éprouvé seul (`outil-dev/admin.js`).
2. Les deux écrans dans `academie.html` et `academie.css`, le prix retiré.
3. Contrôles : audit, `visiteur.js`, `plan-textes.js`, `parcours.js`, capture à 1440 × 900 et à 390 de large.
4. Poussée de la branche. Mise en ligne sur `main` seulement sur accord de Yoan (le compteur Netlify est au-delà de la réserve).

## Hors de cette fiche

Le haut de page (sauf le prix), les dates, les avis, les vidéos, la FAQ. Les autres pages.
