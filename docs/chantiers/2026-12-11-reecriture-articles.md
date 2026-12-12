# Réécrire les articles du Paddock

**11 décembre 2026. Lancé par Yoan. Étape 1 faite : article pilote et nouvelle page, en attente de l'avis de Yoan (D-254).**

## 1. Ce que Yoan veut

> « On va devoir tous les réécrire correctement de toute façon. Changer la mise en page. Mettre des photos. Des trucs bien clean et bien propre. »
> « Faut y mettre des photos, proposer des choses qui aident au référencement. Faut que ça ait l'air professionnel. »

## 2. Décisions de Yoan, 11 décembre

1. **Rédaction** : Claude écrit, JB relit. Avec photos, et ce qui aide le référencement.
2. **Photos** : celles de l'ancien WordPress, rapatriées sur le site et redimensionnées.
3. **Doublons** (six sujets en deux versions, ancien site et blog 2016) : fusionnés en un seul article ; l'autre adresse renvoie vers lui ; rien n'est effacé en base.
4. **Pilote** : « Le transfert de charge ». Yoan valide l'apparence, puis les autres suivent le même modèle.

## 3. Le modèle d'article

- Un titre qui reprend ce que les gens cherchent, une description Google de moins de 155 caractères.
- Une photo en tête, des schémas dessinés pour le site quand ceux d'origine sont trop petits.
- Un chapeau, un sommaire, des intertitres, un encadré « À retenir ».
- Les questions fréquentes en fin d'article, déclarées à Google (données structurées `FAQPage` et `Article`).
- Des liens vers les articles voisins et vers l'offre de JB qui correspond.
- Les faits, chiffres et souvenirs de JB gardés ; ni tiret cadratin ni ton IA (docs/04).

## 4. Ordre

1. Article pilote et nouvelle page d'article, montrés à Yoan.
2. Après son accord : les autres articles, par lots, cachés jusqu'à la relecture de JB (tâche dans son ChatGPT).
3. Redirections des doublons.

## 5. Fait le 11 décembre (étape 1)

- **Une adresse par article** : `/paddock/articles/<adresse>` (`_redirects`). Avant, tous les articles avaient la même adresse pour Google (`paddock/article.html`, le nom après un `#` qu'il ignore). Les anciens liens en `#` marchent encore.
- **La page d'article** refaite : `assets/css/article.css`, `assets/js/article.js` (le style n'est plus écrit dans la page). Tête en photo, fil d'Ariane, sommaire tiré des intertitres, auteur, vidéo chargée au clic, « À lire aussi », données Google (Article, fil d'Ariane, FAQPage). JB connecté voit un article caché, pour le relire.
- **L'article pilote** : en base, rendu visible le 11 décembre pour que Yoan le voie sur le site d'essai (essai--jbemeric-site.netlify.app, page d'article reprise seule sur la branche essai), adresse `le-transfert-de-charge-en-automobile-nouveau`. Photo de l'ancien site (Mégane RS), quatre schémas redessinés en SVG (`assets/images/articles/`). À la validation, il prendra l'adresse de l'article actuel, gardé en copie.

## 6. Reste à décider ou à faire

- L'avis de Yoan sur le pilote.
- Le plan du site (`outil-dev/plan-du-site.js`) ne liste pas encore les articles.
- Les anciennes adresses du WordPress (`jbemeric.com/<article>/`) à renvoyer vers les nouvelles.
- « Challenge JB EMERIC résultats » et « Newsletter » sont visibles dans les Articles : le premier parle d'une offre morte (D-008).
- **Vidéo du pilote** : la vidéo d'origine (`peg7mS8Gpjg`, 2016) est privée sur la chaîne. En attendant, « Les trajectoires à appliquer sur piste mouillée » (`InweoT-TECo`, publique et intégrable). Tâche 19 envoyée à JB le 11 décembre : relire le pilote sur le site d'essai, remettre la vidéo en public. Quand elle l'est, remettre `peg7mS8Gpjg` dans l'article.
- **Lot 1, 11 décembre** : sous-virage, survirage, freinage dégressif, drift. Sources fusionnées (ancien WordPress et blog 2016), photos de l'ancien site, trois schémas SVG (trajectoires de sous-virage et de survirage, pression au freinage dégressif). En base, visibles, adresses provisoires `<adresse>-nouveau`, vérifiés en ligne sur le site d'essai (images envoyées seules sur la branche essai). Leurs liens pointent déjà vers les adresses définitives.
- **Mise en place définitive** (après l'accord de JB) : pour chaque sujet, copier l'ancien texte dans une ligne cachée, donner au nouveau l'adresse définitive, cacher les versions `archives-2016-…` du même sujet.
- « Voiture personnelle » : mis de côté, surtout une ancienne offre (prix, horaires de 2018).
- **Mise en place définitive, 11 décembre, demande de Yoan** (les liens entre articles menaient aux anciennes versions) : les cinq nouveaux textes (transfert de charge, sous-virage, survirage, freinage dégressif, drift) ont pris leur adresse définitive, sans attendre la relecture de JB. Anciens textes gardés, cachés, sous `<adresse>-version-2018`. Versions `archives-2016-…` des mêmes sujets cachées. Lien de la tâche 19 corrigé en base. Vérifié en ligne : chaque lien entre articles mène au nouveau texte.
- **Bloc « Progresser avec JB »**, demande de Yoan : il n'est plus écrit dans les articles. `article.js` le construit depuis `offres` de `site-data.js` et ne garde que les pages publiques (`ROUTES.masquee`). Démasquer une page (Coaching, stages voiture) la fait apparaître dans tous les articles. Contrôle fait en simulant l'ouverture du Coaching.
- **Lot 2, 11 décembre** : Barcelonnette, course de côte du Luc, Rallycircuit (fusionné avec le Rallye de la Sainte-Baume, 301 dans `_redirects`), 2 Tours d'Horloge, la presse. Directement à leur adresse définitive, anciens textes en `-version-2018`. Offres datées retirées (prix, loges, remises, « Challenge »). Vérifié en ligne sur le site d'essai.
- **À faire confirmer par JB** : la place exacte aux 2 Tours d'Horloge 1994 (l'ancien texte dit 16e puis 15e ; le nouveau dit « dans les vingt premiers »).

- **Lot 4, 11 décembre, les récits d'archives** : douze récits du blog unblog fusionnés en six articles neufs, visibles : `saison-2013-formule-renault-classic` (Dijon, Spa, Le Mans, Paul Ricard), `telethon-circuit-du-luc` (2011 à 2015), `mitjet-supertourisme-gt-tour-2014`, `ladies-drivers-day-circuit-du-luc`, `salaire-moniteur-de-pilotage-automobile`, `club-promotion-sport-auto`. Les douze sources sont cachées, leur adresse renvoie en 301 vers l'article qui les reprend. Plus aucune archive visible : bouton « Archives » retiré du Paddock et de la page Articles. Photos de l'ancien WordPress (podium de Dijon, bilan 2012, Mitjet n°56). Noms des clientes de la Ladies Day retirés. Pas de photo trouvée pour le Téléthon, la Ladies Day, le métier de moniteur et le club.
- **Lot 5, 11 décembre au soir, les 16 articles de la tâche 20** (demande de Yoan : tout réécrire, JB décide ensuite garder et corriger, cacher ou supprimer). Choix de JB appliqués : les 6 masqués sont cachés (sorties circuits 2018, nouveau site, newsletter, circuits automobiles, du kart à l'auto, le sport auto pour tous). Les 10 gardés réécrits, prix et dates retirés, à leur adresse définitive, anciens textes en `-version-2018` : voiture personnelle à Lédenon (fusionné avec les sorties circuits), copropriété, Challenge, cadeau, relations publiques, sponsoring, voiture idéale, coaching, et `du-kart-ou-simulateur-a-lauto` (fusion de « du simulateur à l'auto » et « du kart à l'auto »). Sessions à Brignoles non réécrit (deux lignes). Réécrits mais cachés : circuits automobiles, le sport auto pour tous, et un récit tiré de la newsletter, `nogaro-2024-honda-civic-groupe-n`. Trois liens vers des articles cachés défaits. 301 dans `_redirects` pour les sources fusionnées. Vérifié en ligne sur le site d'essai.
- **Relecture par JB (tâche 19)** : son assistant ChatGPT ne sait pas ouvrir les pages d'article (texte affiché par programme). Outil ajouté (choix de Yoan) : table `articles` dans `assistant.js`, lecture d'une ligne en entier (`lire_ligne` dans `mcp.js`), texte long abrégé dans les comptes rendus. Testé sur base simulée. **JB ne l'a qu'après une mise en ligne sur main.** Consigne de la tâche 19 réécrite pour cet outil, avec 37 questions (prix, dates, voitures, accords). Tâche 20 passée à faite.
- **Lot 6, 11 décembre, tout le reste** (Yoan : « tout ce que tu peux réécrire, fais-le »). Quatre articles neufs, cachés, pour JB : `stage-perfectionnement-pilotage-paul-ricard`, `stage-de-drift-circuit`, `rouler-sur-la-glace-isola-2000`, `rallye-monte-carlo-en-helicoptere`. Faits retrouvés ajoutés aux articles visibles : Téléthon (9 300 € en 2013, parmi les 50 meilleurs contributeurs), Mitjet (première course à Nogaro, V6 Nissan, revente), Ladies Day (témoignage de 2016), Lédenon (sens, virages, 3e en 2001). Rien de durable, non repris : calendriers et annonces (2013 à 2018), vœux 2014, 30 ans de compétition (calendrier 2016), tirage au sort, un nouveau pilote, JB en images, accrochage Mitjet / Nissan (litige d'assurance), Sessions à Brignoles (deux lignes). Palmarès 2013 déjà dans `site-data.js`.
