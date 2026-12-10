# Page Groupes : courte, pour ceux qui arrivent de Google

10 décembre 2026. Page `groupes/karting-groupes.html`, toujours masquée.

**Statut** : construite le 10 décembre sur accord de Yoan (« tu peux coder et on lui enverra la maquette »). La maquette part chez JB par le site d'essai. Remise dans le site à la fin, sur accord de Yoan.

## La demande

Yoan, 10 décembre : « Cette page n'a pas besoin d'être très développée, on a déjà tout dans Académie. Elle est très spécifique aux CE, aux colonies de vacances et autres groupes. Juste peut-être penser au cas de ceux qui arrivent sur la page directement via Google. »

## Ce que contient la page

Quatre blocs, avec les composants de l'Académie (`academie.css`). Les exceptions sont dans `groupes.css`.

1. **Haut de page** : « Karting en groupe », une phrase, deux boutons (Entreprises et CE, Colonies et centres).
2. **Les deux publics et le formateur**, sur un écran : deux cartes de même taille (`#entreprises`, `#colonies`), chacune avec son bouton de devis et le bon sujet dans le formulaire ; à droite, la colonne du formateur copiée telle quelle de l'Académie (photo, citation, texte partagé `formateur-recit`, palmarès à la une, lien vers le Palmarès), sur demande de Yoan du 10 décembre. Chaque carte porte « La journée type », vers le déroulé de l'Académie.
3. **Une journée de groupe en images** : une vidéo choisie, écrite dans la page.
4. **Le devis** : deux boutons et le téléphone.

Retirés : le déroulé, l'équipement, la sécurité, les circuits, la FAQ, les vidéos tirées au sort. Ils sont sur l'Académie.

## Les faits

Tous viennent des réponses de JB (`2026-11-05-reponses-jb.md`, questions 11, 20 et 22) ou de l'Académie. Le « challenge » de JB est écrit « course entre collègues » : la règle des offres mortes confond le mot avec le Challenge JB EMERIC (D-008).

## Textes de JB en base

- `karting-entreprise__ent-jb-diplome` (« BPJEPS Sport Automobile et karting · Enseigne depuis 1989 ») : plus d'élément pour lui depuis la copie de la colonne de l'Académie, qui dit « Pilote depuis 1986 · Formateur depuis 1989 ». La ligne reste en base.
- `karting-entreprise__ent-jb-texte-2` (un texte sur les stages enfants, tombé par erreur sur la page Groupes) : l'élément qui le portait n'existe plus, le texte ne s'affiche plus. La ligne reste en base.

## En attente

- **La vidéo des retrouvailles.** Aucune vidéo de ce nom sur les deux chaînes de JB (247 vidéos relevées le 10 décembre). En attendant, la page montre « Soirée karting avec JB EMERIC » (`fDfKSUysAcc`). À remplacer par le lien que Yoan ou JB donneront.
- **Les commentaires de la colonie de l'été.** À recevoir de JB. Ils prendront place dans la carte Colonies ou sous les cartes, mot pour mot.
- **Remise dans le site** : sortir la page des masquées (`theme.css`, `netlify.toml`, `sitemap.xml`), l'ajouter à `perimetre.js`. La route et les redirections existent déjà.
