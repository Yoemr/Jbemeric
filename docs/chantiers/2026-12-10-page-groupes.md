# Page Groupes : courte, pour ceux qui arrivent de Google

10 décembre 2026. Page `groupes/karting-groupes.html`, toujours masquée.

**Statut** : construite le 10 décembre sur accord de Yoan (« tu peux coder et on lui enverra la maquette »), puis **mise en ligne le même jour sur sa demande** (D-243) : retirée des masquées, au plan du site, dans `perimetre.js`, menu et pied de page réaffichés.

## La demande

Yoan, 10 décembre : « Cette page n'a pas besoin d'être très développée, on a déjà tout dans Académie. Elle est très spécifique aux CE, aux colonies de vacances et autres groupes. Juste peut-être penser au cas de ceux qui arrivent sur la page directement via Google. »

## Ce que contient la page

Cinq blocs. Le haut de page vient d'`academie.css`, le reste de `groupes.css`.

1. **Haut de page** : « Karting en groupe », une phrase, deux boutons (Entreprises et CE, Colonies et centres).
2. **Entreprises** (`#entreprises`, fond sombre) : la vidéo de la soirée karting (`fDfKSUysAcc`, confirmée par Yoan le 10 décembre comme celle des retrouvailles), les formules, le devis.
3. **Colonies** (`#colonies`, fond clair, vidéo à droite) : la présentation de la piste de Poullaouen pour une colonie (`9CetfUR_MrU`, à confirmer), l'âge, le devis.
4. **Qui vous encadre** : une bande courte, médaillon de JB, texte partagé `formateur-recit`, lien vers la journée de l'Académie ; à droite, le palmarès à la une de l'Académie (`palmares-une.js`, tenu à jour depuis la page Palmarès) et son bouton. Le palmarès en entier reste sur sa page.
5. **Le devis** : deux boutons et le téléphone.

Retirés : le déroulé, l'équipement, la sécurité, les circuits, la FAQ, les vidéos tirées au sort. Ils sont sur l'Académie.

## Les faits

Tous viennent des réponses de JB (`2026-11-05-reponses-jb.md`, questions 11, 20 et 22) ou de l'Académie. Le « challenge » de JB est écrit « course entre collègues » : la règle des offres mortes confond le mot avec le Challenge JB EMERIC (D-008).

## Textes de JB en base

- `karting-entreprise__ent-jb-diplome` (« BPJEPS Sport Automobile et karting · Enseigne depuis 1989 ») : plus d'élément pour lui ; la bande de JB dit « Pilote depuis 1986 · Formateur depuis 1989 · Diplômé d'État ». La ligne reste en base.
- `karting-entreprise__ent-jb-texte-2` (un texte sur les stages enfants, tombé par erreur sur la page Groupes) : l'élément qui le portait n'existe plus, le texte ne s'affiche plus. La ligne reste en base.

## Réponse de JB, 10 décembre

Une ligne : « À partir de 7 ans et 1,30 m, marque à partir de 4 ans, je vois le reste avec GPT ». Appliqué : la section Colonies dit « À partir de 4 ans : kart électrique de 4 à 6 ans, puis kart 4 temps dès 7 ans et 1,30 m » (le kart électrique de 4 à 6 ans vient de sa réponse du 20 octobre, question 7). Le reste des questions attend.

## Réponses complètes de JB, 10 décembre

Mail « Page Groupes – Réponses complémentaires et photos » (boîte de Yoan). Appliqué le jour même : les formules, l'effectif (6 minimum, 350 déjà accueillis), les circuits (Brignoles en plein air, KIP couvert en soirée, d'autres sur demande), les prestations selon devis, le délai de trois mois au-delà de 50 personnes, la soirée de la vidéo (25 invités, sponsors, orchestre) ; pour les colonies : la pédagogie, six enfants par session, les périodes, les lieux en Provence et partout en France, le partage des rôles avec les animateurs, les papiers. Boutons renommés « Demandez votre devis personnalisé » à sa demande.

Accord de Yoan le même jour, appliqué :
- **Références** : BMW, Société des Eaux de Marseille, Gemalto, Sermap, Alinéa, Eurocopter, en texte, sous les formules entreprises.
- **Photos d'archives** de JB (journée Eurocopter) : `assets/images/groupe-eurocopter-chronos.webp` et `groupe-eurocopter-monoplace.webp`, réduites à 1400 px, avec un id (D-212).
- **Devis de groupe sur la page Contact** : un cadre « Votre devis personnalisé » (organisme, participants, période, lieu, budget) n'apparaît que pour les sujets Entreprise et Colonie ; organisme, participants et téléphone y deviennent obligatoires. Mécanisme général dans `contact-form.js` : `data-sujets` affiche un bloc selon le sujet, `data-requis` et `data-requis-sujets` rendent un champ obligatoire, `data-libelle` envoie la réponse en tête du message (aucun changement côté serveur ni base). Éprouvé : colonie incomplète bloquée, colonie complète envoyée avec les lignes en tête, karting sans téléphone envoyé. Aucun texte de la page Contact en base.
- Accusé de réception envoyé à JB depuis la boîte de Yoan.

Reste : le mot de l'animatrice (chez Yoan, sur WhatsApp).

## FAQ et avis, 10 décembre (soir)

Demande de Yoan : « on n'a pas mis la FAQ groupe, les éventuels avis groupe aussi ». Dix questions écrites d'après les réponses de JB (aucun fait ajouté), insérées en base avec le tag `groupes` ; la base refusait ce tag, contraintes élargies pour la FAQ et les avis. Contrôle négatif : une fausse réponse de la base remplace bien les questions du HTML. Avis : le bloc Google de l'Académie, règle karting ; aucun avis Google ne parle d'un groupe, le seul proche raconte les 8 heures du Roussillon en relais.

## Ordre et barre de devis, 11 décembre

Yoan : le bloc « Dites-nous combien vous êtes » retiré, remplacé par la barre de devis collée en bas de l'écran (composant `resa-barre` de l'Académie : « Demander un devis », « Appeler »). Ordre : haut de page, Entreprises, Colonies, JB, avis, FAQ.

## En attente

- **Les réponses de JB.** Le lien et 15 questions lui ont été envoyés le 10 décembre par mail, depuis la boîte de Yoan (« La page Groupes du site : à valider, et quelques questions ») : formats, taille de groupe, ce qui est compris, périodes, circuits, la soirée de la vidéo et les références pour les entreprises ; la colonie de l'été, ses commentaires, la capacité, l'encadrement, les papiers, les périodes, le prix et les déplacements pour les colonies.

- **Les commentaires de la colonie de l'été.** À recevoir de JB. Ils prendront place dans la carte Colonies ou sous les cartes, mot pour mot.
