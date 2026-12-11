# Référencement Google, audit et actions

11 décembre 2026. Demande de Yoan : un audit complet du référencement, puis les actions classées. Audit fait par cinq agents (technique, contenu, maillage, concurrence, présence hors site). Rien n'est modifié.

**Statut** : validation point par point en cours avec Yoan.
- Point 1 : validé et construit (26 adresses en 301), avec l'inventaire plus bas.
- Point 2 : en attente de JB. Yoan : « il y a des circuits voiture et des circuits karting, ce n'est pas la même chose ». « À 25 minutes de Marseille » pour Le Rove : accordé, vérifié (guide Red Bull).
- Points 4, 5, 6 : validés et construits. Titres « JB Emeric / École de karting, enfants et adultes » et « L'Académie JB EMERIC / Stages de karting dès 7 ans » (base mise à jour : ligne de l'accueil réécrite, ligne du titre de l'Académie retirée pour que le HTML l'emporte, `academie__txt-2` remis avec son accent). Pied de page : « Stage de karting enfant », « Stage de karting adulte », « Karting entreprises et CE », « Karting colonies » (il n'y avait pas d'entrée « Groupes »). Accueil vers « / » ; `pretty_urls = false` dans `netlify.toml`, à vérifier en ligne après la mise en ligne (les liens des pages doivent rester en `.html`).
- Point 7 : validé et construit. Image de la première carte de l'accueil en priorité ; place du menu gardée (saut de l'Académie sur téléphone lent mesuré à 0,097, ramené à 0,022) ; photos réduites à 1200 px en JPEG à l'envoi depuis la gestion, en cache un an. Les photos déjà en ligne gardent leur poids. Polices non traitées (le saut qu'elles causent ne se reproduit pas ici).
- Point 8 : validé (après réexplication) et construit. `outil-dev/dates-html.js`, lancé à chaque mise en ligne de production, écrit les prochaines dates et leur balisage Event dans le HTML ; le dessin d'une carte et d'un Event est dans `assets/js/date-carte.js`, commun avec `dates.js` et `donnees-structurees.js`. Essayé sur une copie : sans JavaScript, 4 vraies dates au lieu des exemples ; avec, aucun doublon ; base injoignable, pages intactes.
- Points 11 à 14 : validés et construits. Bouton « Ses stages de karting » en bas du Palmarès ; Event limités aux dates affichées, avec date de fin, région et organisateur en entier ; fil d'Ariane de Groupes ; titre Contact ; ancres écrites avec leur page, et le défilement doux suit.
- Points 9 et 10 : validés et construits. Menu et pied de page n'écrivent plus les pages masquées (12 liens cachés par page, 0 après) ; `ROUTES.masquee()` demande à theme.css, qui reste le seul endroit qui décide. Les liens cachés écrits dans le corps de l'accueil restent : les retirer décalerait la numérotation des textes de JB. Noindex sur 16 adresses courtes, à vérifier en ligne.

## Où on en est, en chiffres

- **Indexation : bonne.** Les 5 pages publiques ont 100 au score SEO de Lighthouse, aucune n'est bloquée. Vitesse mobile 87 à 97 sur 100.
- **Visibilité : nulle.** Sur 10 recherches testées (« stage karting enfant Marseille », « karting Aubagne », « karting Brignoles »…), jbemeric.com ne sort sur aucune. Les premières places sont tenues par les plateformes (Cap Adrénaline, Funbooker, Sport-Découverte) et les offices de tourisme. Le site n'est en ligne que depuis le 3 décembre : c'est attendu, mais trois choses freinent.
- **Frein 1, les anciennes adresses.** Sur « JB Emeric karting », 8 résultats sur 10 sont d'anciennes adresses WordPress (dont le Challenge en 6e). Elles partent en redirection **provisoire** (302) vers l'ancien site, en noindex : Google ne transmet rien au nouveau site.
- **Frein 2, les circuits absents du texte.** Le titre de l'Académie annonce Trets, Le Rove et Brignoles ; le corps de la page ne parle que de Brignoles. Marseille et Aix ne sont cités nulle part. Aucun lien interne ne contient « stage ».
- **Frein 3, l'adresse éparpillée.** Quatre adresses circulent : Aubagne (Bon Civet), Gémenos (Tripadvisor, Facebook, Yumping, Loisirs.fr), Vauvenargues (Fréquence Sud), avenue de Jouques (fiche légale de l'entreprise). Google s'en sert pour juger qu'une entreprise existe.
- **La place à prendre.** Aucun concurrent ne se présente comme « école de karting » ni ne vend une journée encadrée par un moniteur diplômé : tous vendent des séances de 10 minutes à 20 €. « Stage karting vacances » n'a aucun concurrent précis.

## Actions dans le code (Claude)

Classées par gain attendu, puis par effort.

| # | Action | Gain | Effort | Ce que Yoan verra |
|---|---|---|---|---|
| 1 | **Rediriger définitivement (301) les anciennes adresses indexées** vers la bonne page : `/kart-enfant/` et `/produit/karting-enfant/` vers Académie enfant, `/challenge-jb-emeric/` et `/la-presse-en-parle/` vers le Palmarès, `/du-kart-a-lauto…/`, `/coaching-video-2/`, `/cadeau/` vers l'Académie, `/author/jbemeric/` vers l'accueil. Liste complète tirée de Search Console dès que les chiffres arrivent. | fort | 1 h | Dans Google, les anciens liens mènent directement au nouveau site. |
| 2 | **Les trois circuits dans le corps de l'Académie** : h2 « Une journée à Brignoles » devient « Une journée sur circuit », et une phrase nomme les trois circuits avec « à 25 minutes de Marseille » pour Le Rove. | fort | 0,5 h | Un titre et une phrase changent sur l'Académie. Questions A et B d'abord. |
| 3 | **Cinq questions de plus dans la FAQ** (base) : âge minimum, vacances scolaires, quoi apporter, licence, pluie. | fort | 0,5 h | Cinq questions de plus sur l'Académie et l'accueil. Réponses de JB pour licence et pluie (question C). |
| 4 | **« Karting » dans les grands titres** : accueil « JB Emeric / École de karting, enfants et adultes », Académie « L'Académie JB EMERIC / Stages de karting dès 7 ans ». | moyen | 0,5 h | Le grand titre de deux pages change. |
| 5 | **Mots des liens** du pied de page et des cartes : « Stage de karting enfant », « Stage de karting adulte », « Karting en groupe » au lieu de « Karting enfant »… Répétés sur 9 pages. | moyen | 0,3 h | Les libellés du pied de page changent légèrement. |
| 6 | **Une seule adresse par page.** Netlify sert chaque page en deux exemplaires (`/academie` et `/academie.html`) et le menu vise `/index.html` au lieu de `/`. Couper le réglage « Pretty URLs » de Netlify et viser `/`. | moyen | 0,5 h | Rien. |
| 7 | **Vitesse** : image principale de l'accueil chargée tout de suite (LCP 3,7 s), hauteur du menu réservée (l'Académie saute de 0,29 sur téléphone lent, Google compte au-delà de 0,1), photos des dates réduites à l'envoi (1240 × 1753 pour une petite carte, même photo envoyée trois fois). | moyen | 3 h | La page ne saute plus au chargement sur téléphone ; l'accueil s'affiche plus vite. |
| 8 | **Dates de stage écrites dans le HTML** à chaque mise en ligne, avec leur balisage Event : un robot qui ne lance pas le JavaScript lit aujourd'hui « [Jour] [Date] [Mois] ». Je déconseille les pages par date (D-108) : quelques dizaines de dates par an, personne ne cherche « stage karting 21 décembre ». | moyen | 3 h | Rien, sauf une page déjà remplie avant le chargement. |
| 9 | **Plus de liens cachés vers les pages masquées** : chaque page porte environ 19 liens vers des pages en noindex (menu, pied de page, accueil, ancien site). Ne plus les écrire du tout au lieu de les cacher. | moyen | 2 h | Rien. Touche à nav.js et footer.js (question D). |
| 10 | **Noindex aussi sur les adresses courtes des pages masquées** (`/coaching`, `/paddock`…), servies aujourd'hui sans noindex. | faible | 0,2 h | Rien. |
| 11 | **Un lien vers l'Académie depuis le Palmarès** : la page qui vend l'homme ne mène nulle part. | moyen | 0,3 h | Un bouton « Ses stages de karting » en bas du Palmarès. |
| 12 | **Données structurées de la page Groupes** (école, fil d'Ariane), et Event complétés : heure de fin, adresse complète du circuit, lien propre à chaque date. | faible | 1 h | Rien. |
| 13 | **Titre et description de la page Contact** : « Contact et réservation · Stage de karting JB EMERIC ». | faible | 0,1 h | Le texte sous le lien dans Google. |
| 14 | **Ancres de section** (`#entreprises`, `#colonies`, `#dates`) qui renvoient vers l'accueil pour un robot, à cause du `<base href="/">`. | faible | 0,1 h | Rien. |

## Actions hors du code (Yoan ou JB)

| # | Action | Gain | Qui |
|---|---|---|---|
| 15 | **Avis Google** : un lien d'avis envoyé à chaque famille après son stage. C'est le premier critère du classement local. Je peux l'ajouter au mail de fin de stage. | fort | JB, Claude pour le mail |
| 16 | **Une seule adresse partout** (Aubagne, Bon Civet) et un seul numéro (le 06) : Tripadvisor (46 avis, 4,8), Loisirs.fr (29 avis), Facebook, Yumping, LinkedIn, Fréquence Sud. Fiche légale de l'entreprise (avenue de Jouques) à vérifier. | fort | Yoan ; JB pour la fiche légale |
| 17 | **Fiche Google** : une publication par stage, photos de karting enfant, lien vers l'Académie, deux ou trois questions-réponses. | fort | Yoan ou JB |
| 18 | **Offices de tourisme** (Pays d'Aubagne, Provence Verte à Brignoles, Région Sud) et **sites des trois circuits** : demander une fiche ou un lien. Ce sont eux qui sortent en premier. Gratuit. | moyen | JB |
| 19 | **Facebook** : trois ou quatre pages pour JB. En garder une. | moyen | Yoan |
| 20 | **Fiches périmées** (Dakotabox avec la 206, Yumping, Fréquence Sud avec la Ferrari) : mise à jour ou retrait. | faible | Yoan |

### Suivi des points hors code, 11 décembre 2026 (conversation principale)

- **16, une seule adresse** : en cours. Claude Bureau relève les coordonnées fiche par fiche. LinkedIn : la page affiche deux anciennes adresses de Gémenos ; tâche n° 18 pour JB (donner à Yoan l'accès administrateur). Tripadvisor, Loisirs.fr, Yumping, PagesJaunes : rien de fait à notre connaissance.
- **17, fiche Google** : fait par Claude Bureau. Lien de réservation vers `academie.html`, quatre publications « Événement » (19, 21, 22 et 23 décembre), quatre photos en attente d'examen. Questions-réponses impossibles (rubrique retirée par Google). Suite automatique : D-253.
- **18, offices de tourisme et circuits** : fait pour les offices le 11 décembre (mails de Yoan, JB en copie) : Office de tourisme du Pays d'Aubagne, Provence Verte (circuit Jean Vial à Brignoles), Région Sud (fiche Apidae). Réponses attendues sur le Gmail de JB. Circuits volontairement pas sollicités : idée de partenariat (lien dans chaque sens) proposée à JB, à discuter entre eux.
- **19, Facebook** : en cours. Page « JB Emeric Ecole de Pilotage » (code postal 13420 au lieu de 13400, ancien site) et ancienne page « Stage pilotage JB Emeric » (Gémenos) : tâche n° 17 pour JB (accès administrateur à Yoan). Aucune page supprimée ni fusionnée.
- **20, fiches périmées** : en cours (rapport de Claude Bureau du 11 décembre). Fréquence Sud et Yumping : demandes envoyées, JB en copie, réponses attendues. Smartbox et Dakotabox : message prêt, attend les identifiants du portail partenaire de JB. GoToTheGrid : à faire par JB sur son compte. Ces deux derniers points passent par des tâches pour JB. Yumping compte aussi pour le point 16 (adresse de Gémenos).

## Questions pour Yoan

- **A.** Les trois circuits (Trets, Le Rove, Brignoles) sont-ils tous actifs ? Même prix partout (le registre des avoirs porte 290 € à Trets, le site affiche « dès 195 € ») ?
- **B.** « À 25 minutes de Marseille » pour Le Rove, d'accord ?
- **C.** Licence, pluie, âge du passage chez les adultes, combinaison fournie à l'Académie : réponses de JB.
- **D.** Point 9 : d'accord pour que les pages masquées disparaissent du code du menu (elles reviennent quand on les réaffiche, comme aujourd'hui) ?
- **E.** JB organise-t-il des **anniversaires** ? Si oui, une page « Anniversaire karting » est la requête où les plateformes dominent sans école en face. Idem pour une page « Stage karting vacances scolaires ». Aucune page créée sans accord.
- **F.** Inscription sur une plateforme (Cap Adrénaline, Funbooker) : visibilité immédiate contre commission. À trancher.

## Ce qu'on ne fait pas

- Pages par date de stage (D-108) : voir point 8.
- Balisage FAQPage : Google ne l'affiche plus pour ce type de site depuis 2023.
- Pages par ville : remplacées par les circuits nommés dans les pages existantes, sauf décision de Yoan.

## Ce que les anciennes pages avaient

Point 1 validé le 11 décembre (« oui mais faut noter les éléments présents sur ces pages qu'on n'a pas sur les nouvelles, pour ne rien perdre »). 26 anciennes adresses karting et générales partent en 301 (`_redirects`). Les pages de voitures et les articles de pilotage restent sur l'ancien site, en 302, intactes. Relevé fait le 11 décembre depuis l'API du WordPress. **Les photos, PDF et vidéos mp4 sont hébergés par l'ancien WordPress** : ils disparaîtront s'il est éteint. L'export de `assets/resources/` ne garde que le texte.

Les plus précieux :
1. **Tarifs et formules karting absents** : 130 € de 4 à 7 ans ; coaching demi-journée 4 temps 290 € ; coaching 2 temps 540 € ; tarif dégressif sur plusieurs journées. À confirmer par JB.
2. **Presse absente du Palmarès** : PA Sport (4 articles, 2023-2024 : 206 S16 au Grand Sambuc, « Du kart à la F1 », karting dès 4 ans pour enfants de salariés, Coupe de France à Nogaro), BFM TV 19 novembre 2023 (vidéo `5cLuNWl7zxs`), karting-jm.com, Aubagne magazine novembre 2022, Guide Prestige 2021, La Provence 2021, Échappement 2016 « Les filles pilotent aussi ».
3. **Vidéos par circuit karting** : Le Rove `gQe0MCQQpwM`, `pjspAD_25II`, `XRyvSrJ8-qI` ; Trets `7VwPVRDqtbw` ; déroulé d'un stage `wacIvfM-5u8` ; palmarès `_DeZkf4uHVk`. Longueur des pistes : Cuges 500 m, Hyères 700 m, Trets 700 m, Brignoles 987 m.
4. **Détails de la journée enfant** : karts SODI Funkid (7 à 12 ans, 120 cc, 45 km/h) et RX8 (dès 14 ans et 1,55 m, 270 cc) ; baptême en kart biplace avec JB ; diplôme remis ; navette depuis Aubagne à 9 h ; repas au Vieux Pressoir à Brignoles ; stages le mercredi et pendant les vacances.
5. **Fidélisation** : inscription à la lettre d'information (11 lettres de 2023 à 2024) ; soirée annuelle « Les retrouvailles » au KIP (7e édition le 12 décembre 2024 : chronos, endurance, repas, podium).

Le reste :
- Partenariat ORECA Store (10 %, code JBE10) ; offre comités d'entreprise (15 % sur le karting).
- Stagiaires de 4 à 84 ans ; une cliente qui a roulé jusqu'à 85 ans.
- France Boulon, sponsor depuis 1987 (le site dit 1986, à trancher) ; le maire d'Aubagne Jean Tardito ; lycée La Cordeille, Thomas Racing.
- JB diplômé moniteur de karting en 2024 (PDF) ; moniteurs avec photos sur l'ancien calendrier.
- Karting enfant en compétition depuis 2022, 26 engagés la première année.
- Livre d'or : environ 65 témoignages de 2004 à 2013, presque tous sur les stages auto (offre morte) ; 3 PDF (2005, 2007, 2023).
- 7 PDF de presse et de palmarès (dossier de presse 2009, France Auto n° 99, Var-Matin, « Un Aubagnais en piste » 2021…).
- Morts, à ne pas reprendre : le Challenge et ses inscriptions, la dotation BMW, les voitures (Ferrari, 206, Porsche).

## Découpage proposé

1. Points 1, 6, 10, 14 (adresses et redirections), une seule mise en ligne.
2. Points 2 à 5, 11, 13 (textes), après les réponses A à C.
3. Points 7, 8, 12 (vitesse et dates dans le HTML).
4. Point 9 après la réponse D.
