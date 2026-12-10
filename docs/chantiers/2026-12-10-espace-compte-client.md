# Espace compte client

10 décembre 2026. Fiche à valider par Yoan (« Faisons l'espace compte »). Crée une page et une entrée de menu : rien ne se code avant son accord sur cette fiche.

**Statut** : fiche validée par Yoan le 10 décembre (« Mon compte », dans le menu). Maquette cliquable publiée (artifact « Mon compte JB EMERIC »), en attente de son avis avant tout code.

## Pourquoi

- Demander à chaque client s'il veut recevoir les nouvelles de JB, à sa connexion (fiche `2026-12-10-base-clients-brevo.md`).
- Rattacher les avoirs et les bons à la bonne famille, sans qu'elle ait à garder un code.
- Préparer l'arrivée de la base Access de JB : chaque fiche y deviendra un compte possible.

## Ce que le client verra

1. **Se connecter sans mot de passe.** Il tape son adresse mail, il reçoit un lien, il clique : il est connecté. Rien à retenir, rien à perdre. C'est la même adresse que celle de ses réservations : tout ce qu'il a déjà fait apparaît.
2. **À la première connexion**, une seule question : « Voulez-vous recevoir les nouvelles dates de JB par mail ? Oui, Non ». Modifiable ensuite.
3. **Sa page**, en quatre blocs :
   - ses prochains stages (date, lieu, heure de rendez-vous) ;
   - ses avoirs et bons, avec ce qu'il reste sur chacun et jusqu'à quand ; ils se déduisent seuls à sa prochaine réservation, sans taper de code ;
   - ses stages passés ;
   - ses coordonnées et ses enfants (prénom, âge), qu'il peut corriger ; une famille réserve pour plusieurs enfants.
4. **Réserver connecté** : la fenêtre de réservation est déjà remplie (nom, mail, téléphone, enfant à choisir).

## Ce que JB verra

Rien de nouveau à apprendre : l'espace Clients du tableau de bord montre en plus « a un compte » et son choix pour les mails.

## Comment c'est construit

- Les comptes de connexion de Supabase, déjà utilisés pour l'accès de JB. Un client n'a aucun rôle : il ne voit que ses propres lignes (règles de la base, par son adresse mail). L'accès administrateur reste réservé au rôle « admin » (`est_admin`), déjà en place.
- Connexion par lien envoyé par mail (Supabase « magic link »), pas d'inscription avec mot de passe.
- La table `contacts` de la fiche base clients sert de fiche client : coordonnées, enfants, choix pour les mails.
- Une page `compte.html` (nom à confirmer), et une entrée « Mon compte » dans le menu (`nav.js`).

## À trancher par Yoan

1. **L'entrée** : « Mon compte » dans le menu, ou seulement un lien dans les mails (confirmation, avoir) pour commencer.
2. **Le nom de la page** : « Mon compte », « Espace famille », autre.
3. **La maquette** : je la fais une fois la fiche validée, comme pour le tableau de bord.

## Les listes Brevo, plus simple

Une seule liste « Nouvelles de JB » pour tous ceux qui ont dit oui. Chaque contact porte sa catégorie (karting enfant, karting adulte, pilotage auto) comme une simple étiquette : JB peut choisir d'écrire à tous, ou seulement aux parents d'enfants, sans gérer plusieurs listes. Rien à décider maintenant.

## Remarque

Une ancienne page d'inscription (`admin/signup.html`) existe encore, hors du périmètre. Deux comptes de connexion jamais confirmés, aux adresses étranges, en viennent sans doute. Elle sera à retirer quand l'espace compte la remplacera (suppression sur validation de Yoan).
