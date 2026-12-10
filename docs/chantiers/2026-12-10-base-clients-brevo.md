# Base clients et Brevo

10 décembre 2026. Fiche à valider par Yoan. Demande de JB, mail du 9 décembre « Base clients et synchronisation Brevo » : ne plus ressaisir ses contacts à la main, et cibler ses prochains mailings.

**Statut** : proposée.

## Ce que JB demande

1. Une base unique : nom, prénom, mail, téléphone.
2. Une catégorie : karting enfants, karting adultes, pilotage automobile.
3. L'historique : demandes, réponses, réservations, stages faits.
4. La synchronisation avec Brevo, sans doublons, en distinguant ceux qui acceptent la publicité, et en respectant les désinscriptions.
5. Une copie de chaque réponse envoyée depuis le site vers emeric.jb@gmail.com.

## Ce qui existe déjà

- Les messages du formulaire, les réservations et les bons portent chacun un nom, un mail et souvent un téléphone, dans trois tables.
- L'espace Clients du tableau de bord les regroupe déjà par adresse mail : une personne, toute son histoire (point 3 presque fait, mais rien n'est enregistré à part : la liste est recalculée à chaque ouverture).
- Brevo sert déjà à envoyer les mails du site, et JB y a ses lettres d'information. Le site n'écrit rien dans les contacts Brevo.
- Les réponses envoyées depuis le site ne partent pas en copie à JB (point 5 absent).

## Ce qui est proposé

1. **Une table `contacts`**, une ligne par adresse mail (en minuscules) : prénom, nom, téléphone, catégories, accord pour la publicité (avec la date et d'où il vient), date de désinscription, identifiant Brevo. Elle se remplit seule à chaque message, réservation ou bon : un contact existant est complété, jamais doublé.
2. **La catégorie se déduit** de ce que la personne a fait : la formule réservée (karting enfant, karting adulte), le sujet du message (pilotage automobile, groupes…). Une personne peut en avoir plusieurs. JB peut corriger dans la fiche du client.
3. **L'accord pour la publicité** : une case, non cochée d'avance, dans le formulaire de contact et dans la fenêtre de réservation : « Recevoir les nouvelles dates de JB par mail ». Sans elle, le contact est gardé pour l'histoire, mais il ne part pas dans les listes de mailing.
4. **Brevo** : chaque contact qui a dit oui est envoyé dans Brevo, dans la liste de sa catégorie (Brevo reconnaît l'adresse : pas de doublon). Une désinscription faite dans Brevo revient dans le site et n'est jamais écrasée : le contact n'est plus jamais renvoyé dans une liste.
5. **Les contacts déjà dans Brevo** : au premier passage, le site les lit pour les rapprocher des siens par l'adresse, sans en créer de nouveaux en double.
6. **La copie à JB** : chaque réponse à un client et chaque mail aux familles d'un stage partent aussi en copie cachée à emeric.jb@gmail.com.
7. **Dans le tableau de bord**, la fiche d'un client montre ses catégories et s'il accepte la publicité ; un filtre par catégorie. Les campagnes elles-mêmes se font dans Brevo, comme aujourd'hui.

## Ce que Yoan verra à la fin

- Dans l'espace Clients : catégories et accord sur chaque fiche, un filtre par catégorie.
- Dans Brevo : des listes « Karting enfant », « Karting adulte », « Pilotage automobile » qui se remplissent seules.
- Sur le site : la case d'accord dans le formulaire de contact et la réservation.
- Dans la boîte de JB : la copie de chaque réponse envoyée depuis le site.

## Découpage

1. La copie à JB (petite, peut partir seule et vite).
2. La table `contacts`, remplie à partir de l'existant et à chaque nouvelle entrée ; catégories.
3. La case d'accord sur le site.
4. L'envoi vers Brevo, le retour des désinscriptions, le rapprochement des contacts existants.
5. L'affichage dans l'espace Clients.

## À trancher par Yoan

1. **Les clients qui ont déjà réservé** : la loi permet d'écrire à un client pour des services du même genre s'il a été prévenu et peut refuser à tout moment. Les mettre dans les listes par défaut (avec un lien de désinscription dans chaque mail), ou seulement ceux qui cochent la case ? Les simples demandes de renseignement, elles, demandent la case.
2. **Les listes Brevo de JB** : reprendre ses listes actuelles, ou en créer trois neuves par catégorie.
3. **La copie à JB** : seulement les réponses et les mails aux familles, ou aussi les confirmations de réservation (il les reçoit déjà en avis séparé).

## Réponses de Yoan, 10 décembre 2026

1. Le choix de la publicité se demande à la personne elle-même (« à leur prochaine connexion, un message leur demandant de choisir »). Les clients n'ont pas de compte sur le site : le choix se pose donc à leur prochaine réservation ou prochain message, et par un mail unique avec deux boutons (oui, non). Personne n'entre dans une liste sans avoir dit oui.
2. Listes Brevo : Yoan ne sait pas. Proposition de Claude : trois listes neuves, les listes actuelles de JB laissées telles quelles (rien n'est effacé ni mélangé).
3. Pas de copie à JB : il serait noyé de mails. Les réponses restent lisibles dans la fiche du client, espace Clients. Le point 6 et l'étape 1 du découpage sont retirés.

## Yoan, 10 décembre 2026 (suite) : un espace compte client et la base Access de JB

- Yoan : « il est peut-être temps de créer un espace compte client ». Le choix de la publicité s'y ferait à la connexion. Nouvelle page : à cadrer avec Yoan avant tout code (CLAUDE.md §3).
- JB a une grosse base de données Access qu'il aimerait lier au site. Gros travail. Premier pas proposé : recevoir le fichier, en faire l'inventaire (tables, nombre de fiches, champs), puis décider ce qui passe dans le site. La table `contacts` de cette fiche est pensée pour la recevoir.
- La fiche reste en attente tant que ces deux points ne sont pas cadrés.
