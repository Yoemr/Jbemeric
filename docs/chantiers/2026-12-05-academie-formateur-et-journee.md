# Académie : formateur et forfaits, niveaux et journée

5 et 6 décembre 2026. Maquettes choisies par Yoan dans le canevas Design (https://claude.ai/artifact/8wfbYs9fzyVpFPHkn9U79A), page « Académie : formateur et journée », planches `FormateurB` et `JourneeM` (les seules restantes sur cette page). À valider par Yoan avant tout code.

## Ce que Yoan verra à la fin

Sur ordinateur, page Académie, sous le haut de page :

1. **Un écran « formateur et forfaits ».** À gauche, sur fond blanc : « Enfant ou adulte, choisissez votre journée » et les deux forfaits côte à côte, en cartes bleu marine de même taille, sans prix, boutons alignés en pied de carte. À droite, sur fond sombre bord à bord : photo du podium 1991, médaillon de JB au micro, nom, citation, paragraphe « Depuis 1989, l'Académie a formé… », palmarès en deux colonnes, bouton jaune aligné sur ceux des cartes.
2. **Un écran « niveaux et journée ».** À gauche, sur fond sombre : les cinq niveaux en escalier, marches bleu marine de plus en plus larges, le 5 Compétiteur en haut et en jaune avec « Porte de la compétition ». À droite, sur fond blanc : la journée en grille de photos, deux pour le matin (10 h, Matin), une bande jaune pour midi, deux pour l'après-midi (Après-midi, 18 h), l'heure en grand sur chaque photo.

Photos de la journée : plan de piste (`jb-emeric-briefing-enfants.jpg`), briefing (`briefing-karting-enfant.jpg`), kart en piste (`karting-challenge-auto.jpg`), et pour 18 h une image tirée de la vidéo « Les bases du pilotage » (JB devant le plan du circuit de Brignoles avec les enfants). Cette dernière devient un fichier neuf dans `assets/images/`, avec un id pour le live-editor (D-212). Les deux premières sont petites et un peu floues : à remplacer quand JB aura mieux.

Questions à poser à JB pour développer la journée (heure d'arrivée, nombre et durée des sessions, théorie, retours, repas, diplôme, nombre de pilotes, pluie) : liste du 5 décembre dans la conversation, à ranger dans le document « Questions pour JB » si Yoan le souhaite.

Les deux blocs de la page actuelle qu'ils remplacent disparaissent : les trois voies avec la progression, le déroulé seul, et le grand bloc formateur et palmarès plus bas.

**Prix retiré du haut de la page** : le bouton du haut de page devient « Réserver une journée », la barre fixe du bas devient « Une journée de karting, repas compris ». Les dates à venir gardent leur prix, chacune le sien.

## Sur téléphone

Pas de maquette. Les deux moitiés de chaque écran s'empilent : forfaits puis formateur, niveaux puis journée. Les cartes passent l'une sous l'autre, l'escalier garde ses marches, la grille de photos passe sur une colonne. Le « un seul écran » ne vaut que sur ordinateur.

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

## Ajout du 6 décembre : dates, vidéos, avis, et l'ordre de la page

Yoan ajoute au chantier « Prochaines journées », « Voir avant de s'inscrire » (YouTube) et « Avis pilotes », avec avis pilotes en dernier. Maquettes dans le canevas (planches `Dates`, `Videos`, `Avis`), à valider.

Ordre visé : haut de page, formateur et forfaits, niveaux et journée, prochaines journées, vidéos, FAQ, avis pilotes.

**Prochaines journées** (planche `Dates`) : photo « Offrir une journée » à gauche (inclus, boutons Offrir et Appeler), dates à droite en cartes bleu marine, deux par ligne, avec filtres Toutes / Enfant / Adulte, jauge des places, prix de la date, Réserver. Le nombre de cartes suit les dates réelles (`dates.js`).

**Photo de chaque journée** (accord de Yoan du 9 décembre) : la carte d'une date montre la photo de la date (`events.photo`, posée par JB) ou, à défaut, la photo de son circuit. Nouvelle colonne `circuits.photo` avec son crédit (auteur, licence). Les 16 circuits en base reçoivent une photo libre de droits (filtre Creative Commons, Wikimedia Commons), crédit affiché en petit. Pour un circuit ajouté plus tard par JB ou par l'assistant, la fonction qui l'enregistre cherche elle-même une photo sous licence libre et la pose ; JB peut la remplacer.

**Vidéos** (planche `Videos`) : une vidéo à la une, trois en liste. **Mise à jour automatique** (accord de Yoan du 9 décembre) : une fonction Netlify lit le flux public des dernières vidéos de la chaîne YouTube de JB (sans clé), garde celles dont le titre parle de karting, et `videos.js` les affiche. La liste écrite à la main dans `site-data.js` reste en secours si YouTube ne répond pas. Les deux boutons de playlists sans lien (« [PLAYLIST KARTING DE JB] ») disparaissent tant que Yoan n'a pas fourni les liens.

**Avis pilotes** (planche `Avis`), en dernier sur la page : note et classements à gauche, six avis à l'écran, flèches pour les suivants. **Règle automatique** (accord de Yoan du 9 décembre) : avis Google à 4 ou 5 étoiles, sauf ceux qui citent une voiture ou un circuit auto (liste de mots tenue dans le code, contrôle négatif à faire). Remplace le filtre actuel « kart », qui ne laisse passer que 5 avis sur 32. Sur la base du 6 décembre, la règle doit donner une douzaine d'avis.

**Section future, sans page pour l'instant** : « Ils ont été formés par JB et sont devenus pilotes ». Rien n'est créé tant que Yoan n'a pas donné son accord explicite (CLAUDE.md section 3).

## Hors de cette fiche

Le haut de page (sauf le prix), la FAQ. Les autres pages.
