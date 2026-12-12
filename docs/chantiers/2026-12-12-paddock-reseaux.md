# Paddock : les réseaux sociaux

12 décembre 2026. Suite de la fiche `2026-12-11-paddock.md`. Le cahier des charges d'origine du Paddock est perdu ; la vision (docs/00, 5.5) le résume : « une section en tête qui montre tout ce qui se passe dans l'entreprise, le reste réparti sur la page : forum, blog, réseaux sociaux, YouTube ». Les réseaux sociaux manquent.

## 1. Décisions de Yoan (12 décembre)

- Le visiteur voit **les dernières publications**, mises à jour seules, comme les vidéos YouTube.
- **Une section « Réseaux » à part**, avec les dernières publications de chaque réseau ; dans **« À la une »**, seulement la toute dernière publication, tous réseaux confondus.
- Réseaux : **Instagram**, **les deux pages Facebook** (« JB EMERIC Since 1989 » et « Stage pilotage JB Emeric | Gémenos »), **TikTok**.
- **LinkedIn** : une carte avec un lien vers le profil de JB tout de suite ; et création d'une page entreprise, pour la brancher plus tard.

## 2. Comment

Une fonction par réseau, sur le modèle de `videos-youtube.js` : elle lit les dernières publications et rend une liste ; la réponse est gardée une heure par Netlify, la page n'interroge jamais un réseau elle-même. Sans réponse, la section montre une carte par réseau avec un bouton « Suivre » (jamais un trou).

Les publications sont dessinées par le site, aux couleurs du Paddock : photo, début du texte, date, lien vers le post. Pas de cadre fourni par Facebook ou TikTok : ils déposent des traceurs qui demanderaient un bandeau de consentement, et ne suivent pas le design.

| Réseau | Ce qu'il faut | Délai |
|---|---|---|
| Facebook, deux pages | Une application Meta (developers.facebook.com) dont JB est administrateur, et un jeton de page qui n'expire pas | Rapide, pas de validation Meta tant que seuls JB et Yoan s'en servent |
| Instagram | Le compte en mode « professionnel », relié à une des pages Facebook ; même application Meta | Rapide |
| TikTok | Une application TikTok (developers.tiktok.com), validée par TikTok, puis JB autorise une fois | Quelques jours, refusable |
| LinkedIn | Page entreprise créée par JB, puis accès demandé à LinkedIn | Semaines, incertain. Carte de lien en attendant |

Les jetons vont dans les variables secrètes de Netlify, comme ceux de Google (`_google.js`). Ni Claude ni Claude Bureau ne recopient un jeton ou un mot de passe : un bouton « Connecter » dans le tableau de bord fait l'échange, JB se connecte lui-même. À défaut, Yoan colle le jeton dans Netlify.

## 3. Étapes

1. Claude Bureau, sur l'ordinateur de JB : vérifier les deux pages Facebook (administrateur, abonnés), passer Instagram en compte professionnel relié à une page, créer l'application Meta, demander l'application TikTok, créer la page entreprise LinkedIn. Prompt prêt, à valider.
2. Pendant ce temps, Claude : la section « Réseaux » avec ses cartes de lien (visible tout de suite), les fonctions Facebook et Instagram, le bouton « Connecter », la dernière publication dans « À la une ».
3. Branchement Facebook et Instagram, puis TikTok à sa validation, puis LinkedIn.

Ce que Yoan verra à la fin de l'étape 2 (site d'essai) : une section Réseaux sous les vidéos, avec une carte par réseau ; les publications apparaissent dès qu'un réseau est branché.

## 4. À valider

- Ce plan : validé par Yoan le 12 décembre.
- Le prompt pour Claude Bureau.

## 5. Fait le 12 décembre (étape 2)

- Paddock : section « Réseaux » (`#reseaux`, sous les vidéos), une carte par compte avec « Suivre » (`assets/js/paddock-reseaux.js`, comptes dans `site-data.js`, adresse de la seconde page Facebook corrigée) ; dès qu'un compte est branché, ses dernières publications, et la plus récente dans « À la une » (colonne « À venir »). Raccourci « Réseaux » dans la navigation de la une.
- Fonction `netlify/functions/reseaux.js` (`/api/reseaux`) : lecture Facebook, Instagram, TikTok (jeton TikTok renouvelé seul), connexion Meta et TikTok avec état signé, retour vers le tableau de bord. Table `reseaux_comptes`, sans aucune lecture publique.
- Tableau de bord : onglet « Réseaux » (Réglages) avec les boutons « Connecter » (`assets/js/gestion-reseaux.js`).
- Essayé : section sur le serveur local avec publications simulées (texte échappé, lien non https écarté ; contrôle négatif : sans échappement, la balise passe) ; sans réponse, les cartes restent. Fonction sur base et réseaux simulés : connexion refusée sans session, état faux refusé, deux pages et l'Instagram enregistrés, une page en erreur n'empêche pas les autres.
- Non essayé contre les vrais réseaux : il faut les applications (étape 1).
