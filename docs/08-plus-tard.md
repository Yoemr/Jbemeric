# Plus tard

**Le seul endroit où vont les détails.** Demande de Yoan, 9 août 2026 : « on s'occupe du focus ensemble, et tu notes quelque part les détails qu'on devra s'occuper plus tard ».

Rien de ce qui est ici ne se traite sans qu'il le demande. Rien de ce qui est ici ne se mentionne dans une réponse, sauf s'il pose la question ou si ça casse le sujet en cours.

Trois niveaux, et un seul critère pour les départager : est-ce que ça empêche le site de fonctionner ?

---

## A. Bloque le fonctionnement

Ce qui empêche quelqu'un de faire ce que le site propose.

| Quoi | Où | État |
|---|---|---|
| Le dashboard de JB ne permet ni d'ajouter, ni de modifier, ni de publier un événement | `admin/dashboard.html`, `assets/js/admin.js` | chantier complet, dit par Yoan |
| Le bouton « nouveau sujet » du forum cherche un élément absent de la page, et accuse le visiteur de ne pas être connecté | `paddock.html`, `paddock-modules.js` | D-094 |
| La connexion et la sauvegarde d'un texte par JB n'ont jamais été testées | `auth.js`, `live-editor.js` | demande un poste connecté |

---

## B. Données fausses, corrigeables en cinq minutes

Yoan, 9 août : « on s'en fout des événements passés, des voitures qui n'existent plus. Quand toute la partie technique fonctionnera on pourra en 5 min mettre à jour les événements. »

**Ne rien corriger ici avant que la technique tourne.**

| Quoi | Combien |
|---|---|
| Événements plaçant une voiture au Circuit de Brignoles, qui est une piste de karting | 5 lignes de `events`, dont 2 dates publiques à venir |
| Événements passés encore marqués `Open` et visibles en base | 7 lignes |
| `track.html`, descriptions pour Google : Spa, Barcelone, « votre voiture ou location », Brignoles cité comme circuit automobile | 3 balises |
| `paddock.html`, lignes d'événements écrites en dur, dont quatre placent une Caterham à Brignoles | 6 lignes |
| FAQ de `track.html` promettant Caterham, 206 S16 et Lotus Elise à la location | 1 question |
| L'avis de Montaner parle du Circuit du Luc et son contexte annonce Paul Ricard | 1 ligne d'`avis` |

---

## B bis. Chantier suivant, déjà cadré

- **Aller chercher ce que la source ne publie pas.** Décision de Yoan du 10 août : « pour toutes les informations qu'on n'a pas mais dont on a besoin, il faut qu'on trouve l'information d'une manière ou d'une autre. Ça peut être un script chargé seulement quand nécessaire, ça peut aussi être par IA, mais attention aux coûts et à la véracité. » Concerne le prix, la description et l'état complet, tous les trois absents du Circuit du Var. À faire à la demande, ligne par ligne, jamais en masse.
- **Les autres circuits.** Deux sources branchées, le Circuit du Var et Lédenon. Restent au moins le Paul Ricard, dont l'adresse d'agenda est à retrouver, et le Grand Sambuc. `calendrier-piste.fr` est écarté : il ne recense que la moto. Chaque source demande de regarder la forme de sa page et d'écrire son parseur dans `veille_extraire` ; une source de même forme qu'une existante est une simple ligne dans `veille_sources`, sans code.
- **Un onglet par fonction restante** dans `admin/gestion.html` : inscriptions, circuits, documents, forum, utilisateurs. Un fichier chacun, sur le modèle de `gestion-faq.js`.
- **Le référencement des pages d'événement.** `build-cache.js` doit pré-générer un fichier par date, avec titre, description, texte dans le HTML, `schema.org/Event` et sitemap. Aujourd'hui un robot lit « Chargement » sur toutes les dates. Chantier suivant, D-108.
- **`track-render.js` porte encore son ancien nom.** La fiche en est sortie le 9 août, il ne reste que la grille et ses filtres. Le renommer en `evenements-grille.js` est maintenant sans risque, mais sans urgence non plus.
- **Les trois événements de travail** portent `source_veille = 'PROTOTYPE'`. À effacer le jour où de vraies dates les remplacent : `delete from events where source_veille = 'PROTOTYPE';`

---

## C. Décisions en attente de Yoan

Aucune ne se prend sans lui.

**Sur les événements**

- Le bouton « je viens », sous la forme allégée « dites-moi si vous venez ». Le vote a été retiré, rien n'a été mis à la place.
- La forme de la page : pages filles, onglets, ou page unique avec filtres. Contrainte déjà actée : ce qui mérite une adresse doit en avoir une.
- Où placer le compteur « X dates, Y inscriptions ouvertes », dont le code a été retiré faute d'endroit où l'afficher.

**Sur le modèle économique**

Mot de Yoan, 11 août 2026 : « reste à réfléchir à la partie business plan, comment on facture ça. Mais pour l'instant je sais pas. » Rien ne se construit là-dessus tant qu'il n'a pas tranché.

- Le champ `mode` d'`events` porte déjà cinq façons de facturer une date : `entier` (JB loue le circuit et vend la journée, il porte le risque), `box` (le client paie le circuit pour rouler et JB pour être suivi), `greffe` (frais partagés), `coaching` (JB ne vend que ses heures), `moniteur` (une autre école le loue). La question n'est pas d'inventer un modèle, c'est de choisir lequel on pousse et à quel tarif.
- Les six dates en ligne au 11 août sont toutes en `greffe`, le mode sans risque.
- La colonne `cout` d'`events` existe et **rien ne l'écrit ni ne la lit**. Elle a été prévue pour poser le coût de la journée en face du prix de vente. Le jour où il faudra savoir ce que rapporte une date, la base est prête.
- Question qui décide du reste : JB vend-il une journée ou vend-il ses heures. Avancer de l'argent oblige au remplissage, vendre ses heures ne risque rien mais plafonne au temps disponible.

**Sur la conversion**

- Le bouton or du menu, présent sur les neuf pages, mène à la création d'un compte. Devient-il un appel à joindre JB ?
- Aucune page de l'Académie ne propose de téléphone ni d'adresse dans son corps.

**Sur la base**

- Table `messages` écrite et non appliquée, `outil-dev/migrations/2026-08-08-table-messages.sql`. Elle attend une section Messages dans le dashboard, sans laquelle les messages arriveraient là où personne ne regarde.
- Colonne `nb_votes`, tables `votes` et `track_days` : mortes, plus rien ne les écrit. Les supprimer est irréversible.

**Sur le code**

- **Deux feuilles au-dessus du seuil de sélecteurs morts.** `theme.css` à 44 %, `track.css` à 41 %. Les deux sont du code mort qui vient de franchir un seuil parce que le fichier a maigri, pas un défaut nouveau. Un oui les nettoie ensemble.
- **Le bloc « page suivante » de `theme.css` est mort en entier** : 7 règles `.next-link` et `.nl-*`, 25 variables `--next-*` qui n'alimentent qu'elles, et trois entrées dans la liste des sélecteurs modifiables de `live-editor.js`. Aucune page ne porte ce balisage. C'est ce qui fait passer l'audit à 1 faute depuis que `theme.css` a maigri de 96 lignes. La suppression est bornée et prouvable, elle attend un oui.
- **48 sélecteurs morts dans `track.css`** : `.sec`, `.sec-w`, `.kick` et leurs voisines, les règles de l'ancienne mise en page de `track.html`, restées quand le balisage a été refait en `evenements.html`. Suppression bornée, elles ne servent nulle part.
- La page d'une date, `evenement.html`, n'a ni bloc d'avis ni FAQ. Les deux composants sont prêts, il suffit de poser `data-avis` et `data-faq` dessus. Sa structure n'a pas été décidée.

**Sur le contenu**

- **Où la FAQ mérite d'être, et où elle ne sert à rien.** Mot de Yoan, 9 août : « faudrait aussi réfléchir à la pertinence de la FAQ, elle est peut-être à des endroits pas forcément essentiels, mais pour l'instant pas grave. Une fois que le système marche c'est très facile d'ajouter ou supprimer une section sur une page. » Elle est aujourd'hui sur six pages, par héritage et non par choix. À reprendre page par page quand le site tournera. Le bloc d'avis pose la même question.
- La page JB, validée dans le principe, avec le palmarès dedans. Entrée de menu à décider.
- **Section « JB + les pilotes qu'il a formés » absente de `coaching.html`** (et probablement de `competition.html` plus tard). Hyper importante : le site vend un homme, pas un parc. La liste des pilotes formés est le seul argument d'autorité concret. À construire avec les données de JB.
- **Les deux offres de `coaching.html` sont à re-travailler.** Visuellement présentables depuis le 17 août, mais le marketing est mauvais : un pilote fortuné ne clique pas sur l'offre Compétition telle qu'elle est formulée, et l'offre Amateur ne dit pas clairement ce qu'elle inclut. À reprendre avec Yoan quand la structure technique sera stable.
- La page « nos voitures », sujet séparé. Idées de Yoan dans `docs/99` : louer aux équipes, s'appuyer sur les clients qui en possèdent, reconstruire un parc avec des investisseurs rémunérés.
- Photos et vidéos, reprise complète avec JB. Beaucoup sont provisoires.

---

**Sur le site karting (audit du 9 au 11 octobre 2026)**

- **Le formulaire de contact n'envoie rien lui-même** : il ouvre la messagerie du visiteur (D-082). C'est le seul chemin de réservation. Netlify Forms le ferait sans serveur.
- **Une page 404 au style du site.** Une adresse fausse affiche la page anglaise de Netlify.
- **Les vidéos sur tablette.** Une tablette les charge (45 Mo sur l'accueil). La règle du 6 août visait le téléphone.
- **La vidéo du hero de l'accueil montre des GT au Paul Ricard.** Proposition : « Conseil karting », 4,6 Mo, JB qui briefe des enfants.
- **Le bandeau du parcours sous les portes de l'accueil** répète les deux voies avec une flèche, ce qui suggère qu'on passe de l'enfant à l'adulte.
- **La FAQ commune aux trois pages de l'Académie** (D-117) : la page des parents montre des questions d'adultes et deux prix. Elle pose aussi deux fois les mêmes questions : ordres 30 et 140 (délai pour atteindre C5), 50 et 130 (journée sans engagement), 120 et 160 (circuits), 100 et 150 (matériel). Passer en `visible = false` les ordres 140, 160 et l'un de 50 ou 130.
- **Fermer les inscriptions de compte dans Supabase** (Authentication). Elles ne donnent plus aucun droit (D-193), mais la page est masquée.
- **Les descriptions d'image en base** (D-203). Trois photos remplacées par JB gardent la description de l'ancienne : le podium de 1991 sur l'Académie, le kart de 1986 et le briefing des enfants sur Karting adulte. Écrire les vraies descriptions en base, puis faire lire `alt_text` par le live-editor.
- **La photo de partage.** Le podium Paul Ricard 1994 sert d'aperçu à l'accueil, au contact, aux pages légales et à la connexion ; Karting adulte n'en a aucune. Toutes font 300 px de large, floues en grand. Une photo karting d'au moins 1200 × 630 réglerait les deux.
- **Le mot « cursus »**, que `docs/04` demande d'éviter, apparaît 27 fois (boutons, sur-titres, FAQ). La règle tient-elle encore ?
- **Le domaine définitif.** 75 adresses `jbemeric.netlify.app` écrites en dur (canoniques, `og:url`, sitemap, `robots.txt`). Le jour de la bascule vers jbemeric.com, les changer en une fois.
- **Les données structurées pour Google** (fiche d'entreprise). Aucune sur les huit pages. À écrire une fois depuis `site-data.js` ; reste à choisir entre l'adresse d'Aubagne et la seule liste des circuits (`docs/04` section 6).
- **Le « 01 » devant l'Académie sur l'accueil** ne renvoie plus à aucune suite depuis que les sections 02 à 04 sont masquées.
- **Accueil vitrine et Académie de vente** (6 novembre, canevas https://claude.ai/artifact/8wfbYs9fzyVpFPHkn9U79A, page « Accueil et Académie »). L'accueil présente JB et une carte par activité (Coaching et Stages grisées tant qu'elles sont masquées), les dates et les avis de toutes les activités ; l'Académie garde ses sections et gagne les prochaines journées, les avis karting et une barre Réserver collante. À cadrer par une fiche avant le code : grille d'activités pilotée par une liste, une ligne par activité.
- **Avis Google et Trustpilot de JB**, vrais commentaires, à importer dans la table `avis` (section avis existante) avec le tag `academie` pour ceux qui parlent de karting. Lien Trustpilot à demander à Yoan, introuvable par la recherche. Le site jbemeric.com a des nouveautés récentes à reprendre. Les deux hôtes sont bloqués dans l'environnement par défaut : l'environnement « Jbemeric » (créé le 6 novembre) les autorise, à choisir pour la prochaine session.
- **La maquette d'accueil du 5 novembre, à réutiliser pour la page Académie.** Canevas Design https://claude.ai/artifact/8wfbYs9fzyVpFPHkn9U79A, artboards `Main.dc.html` (ordinateur) et `Telephone.dc.html`. Yoan a gardé l'accueil d'origine, mais veut garder cette proposition : hero « Apprendre à piloter avec Jean-Baptiste Emeric », bandeau de chiffres (Volant Palmyr 1987, 37 saisons, 6 pilotes, 195 €), trois cartes enfant, adulte, groupes, section Formateur avec portrait et diplôme, la journée de 10 h à 18 h, bandeau Réserver. Faits tirés des réponses de JB (`docs/chantiers/2026-11-05-reponses-jb.md`). Les pistes A et B de la section Académie de l'accueil sont sur le même canevas.
- **« Un moniteur diplômé d'État »** sur la carte Karting enfant et dans sa description Google présente un moniteur anonyme, alors que la FAQ dit « c'est JB ou personne ».
- **La compétition en kart 125 cc fait-elle partie du site karting ?** La page Compétition est masquée, mais l'accueil promet « de 7 ans à la compétition officielle », Karting adulte « au bout, la compétition », Karting enfant garde sa section sur le 125 cc à boîte (sans bouton), et trois questions de FAQ en parlent (ordres 30, 40 et 180). Si non : ces trois questions en `visible = false`, les phrases se reformulent dans le HTML.
- **Les raccourcis de `_redirects`** : `/stages`, `/coaching`, `/palmares` et `/inscription` mènent à des pages masquées. Les pointer vers l'Académie ou le contact le temps du masquage (en 302), ou les laisser.

## D. Propre mais sans conséquence

**Repoussé par l'audit du 9 au 11 octobre 2026**

- Le live-editor balaie aussi la FAQ et les avis écrits dans la page : ce que JB y modifierait au crayon serait remplacé par la base à l'affichage. Les exclure du balayage décalerait la numérotation des anciens contenus qui les suivent ; à faire le jour où ces anciens contenus auront tous migré.
- Sur ordinateur, la vidéo du hero est téléchargée deux fois quand la base en fournit une autre (fichier local, puis copie de la base).
- `build-cache.js` laisse en place le filet d'une page qui n'a plus aucun contenu en base. Lui faire écrire un filet vide. (Le filet de l'Académie et de Karting adulte a été recuit le 11 octobre, D-206.)
- Si jsdelivr ne répond pas, le filet de secours ne sert pas : le live-editor ne s'exécute pas du tout (import statique).
- `karting__img-5` : une vidéo d'étape tomberait sur le fond de la section pont de Karting adulte le jour où la Compétition reviendra.
- Les images d'attente des vidéos (`poster`) font 300 px de large et s'affichent floues en grand.
- Un lien « aller au contenu » et une balise `<main>`. La balise changerait l'adresse de tous les textes de JB (elles commencent par `s_body__`) : à faire avec une migration des clés.
- Des libellés de 7 et 8 px : catégories du palmarès de l'Académie, méta des vidéos, nom des sections de l'accueil. La couleur a été relevée (D-201), la taille est restée.
- Les descriptions Google de l'accueil (187 caractères) et de l'Académie (183) sont coupées vers 155.
- L'accueil n'a qu'un titre, « JB EMERIC » : les intitulés des portes sont des `div`. Les passer en `h2` dans `sync-mirror.js`, ou poser `role="heading"`.
- Pied de page entre 640 et 959 px : le bloc Contact reste seul sur une deuxième ligne, plus visible depuis que le masquage a réduit les colonnes à deux liens.
- Le contenu masqué reste dans le HTML (D-186) : un robot lit sur l'accueil 187 mots masqués pour 205 visibles. Les trois sections finales de l'accueil pourraient passer dans un `<template>` sans décaler aucun texte balayé.
- Les grilles d'évaluation enfant et adulte disent la même chose avec des mots différents, et la typographie flotte : « 195€ » et « 195 € », « 125cc » et « 125 cc », « 1m30 » et « 1,30 m ».


À ne traiter que si un jour il n'y a plus rien d'autre à faire.

- 7 sélecteurs CSS morts dans le périmètre, tous dans des `@media`.
- 5 photos identiques au bit près sous deux noms, 19 jamais employées.
- `admin.js` : `togglePin` et `toggleThreadVisible` ne sont appelés par personne, `deleteThread` est défini deux fois.
- `robots.txt` bloque quatre anciennes URL qui n'existent plus, et ne couvre pas les vraies sous `admin/`.
- `admin/login.html` et `admin/signup.html` embarquent un pied de page recopié en dur, tronqué au milieu d'un mot sur l'un des deux.
- Automatisation des réseaux sociaux depuis le dashboard, idée de Yoan dans `docs/99`.

- **Palmarès de l Académie automatique** (demande de Yoan, 6 novembre). La colonne « 40 ans de compétition » de `academie.html#palmares-academie` est une copie à la main de 7 résultats. La générer depuis `JBEMERIC_DATA.palmares` filtré sur `highlight:true` (10 aujourd hui), comme la page Palmarès. Avant : vérifier que retirer les 7 blocs écrits ne décale pas les identifiants positionnels `txt-N` du live-editor sur le reste de la page.

- **Après D-212.** (1) Les sections 02 à 04 de l'accueil, masquées, gardent leurs classes `snap-*` : à revoir le jour où l'une revient, `snap.css` n'est plus chargé. (2) `buildAcademieCards` et les règles `.acad-*`, `.timeline`, `.tl-dot` sont mortes. (3) L'accueil ne montre que les dates karting (`data-dates="karting"`) : élargir quand une autre activité revient. (4) Onglets par playlist YouTube sur l'Académie, quand on aura les liens des playlists de JB. (5) Avis karting de Google et Trustpilot à importer avec le tag `academie` : ils remplacent seuls les cartes d'exemple.

- **Demandes de JB par son assistant (3 décembre 2026)**, rangées dans `demandes_assistant` :
  - n° 3, **paiement Wero** en plus de PayPal. Wero n'existe pour l'e-commerce en France que depuis fin 2026, et seulement par un prestataire de paiement (Payplug du groupe BPCE, Axepta de BNP Paribas, Mollie, Worldline) : contrat à ouvrir au nom de l'association, frais à demander. À revoir quand la banque de l'association sera connue.
  - n° 4, **bon cadeau en PDF imprimable** (modèle recto verso de JB, « BON CADEAU RECTO VERSO 2 026.pdf ») : fichier reçu le 3 décembre (mail « BON CADEAU », remarque de JB : « Je l'aurais mis plutôt au singulier !! », sens à préciser). C'est un scan de l'ancienne carte : le recto (logo et « BON CADEAU » sur fond noir) se réutilise ; le verso est périmé (stage, baptême, conduite sur route, choix Ferrari, Porsche, Lamborghini… : offres mortes, D-008 ; « onglet RÉSERVATION » de l'ancien site). Verso à refaire pour le karting, avec le code, la formule, le bénéficiaire et la marche à suivre sur le nouveau site, puis PDF généré après paiement et joint au mail.
- **Confidentialité** : les données des clients (nom, mail, téléphone) consultées par l'assistant passent par ChatGPT (OpenAI). Une ligne à ajouter à la page Confidentialité.
- **Clés d'API Plesk inutiles** (4 décembre 2026) : deux clés de test (« Claude Code » la plus ancienne, « Claude Code 2 ») et neuf « For Plesk Migrator extension » donnent toutes les pleins pouvoirs sur le serveur. `secret_key --delete` exige la valeur de la clé (inconnue) ; la table `secret_keys` de `plesk db` n'a ni numéro ni description lisible (`SELECT … WHERE description LIKE 'Claude%'` ne trouve rien, `DELETE` n'a rien supprimé). Deux essais, arrêt. À faire avec l'informaticien ou à la sortie du serveur IONOS. Seule la clé « Claude Code » la plus récente sert (accès direct de Claude, acquis 2.29).

---

## Wero au Crédit Mutuel (recherche du 8 décembre 2026, demande de JB, aucun contrat)

Wero se paie en ligne depuis 2026, mais l'accès des commerçants français est encore en cours de déploiement. Au Crédit Mutuel, la voie serait Monetico (offre associations, avant Wero : 75 à 350 € HT à l'ouverture, puis 7 à 50 € HT par mois, plus les commissions) ; aucune source ne confirme encore que Monetico accepte Wero, ni de tarif Wero pour les commerçants après 2026 (estimations non officielles de 0,2 à 0,5 % par paiement). Trois questions à poser au conseiller de l'association : Monetico accepte-t-il Wero ? Quel abonnement et quelle commission pour une association ? Les frais fixes s'ajoutent-ils à PayPal ou le remplacent-ils ? Sources : creditmutuel.fr (Monetico associations, Wero), ecommerce-nation.fr (Wero e-commerce).

---

## Revoir l'édition des textes sur le site (idée de Yoan, 10 décembre 2026, à réfléchir)

Point de départ : JB était connecté au site sans le savoir (demande n° 10 de son assistant, 9 décembre). Ce que Yoan n'aime pas ou remet en question dans l'éditeur actuel (`live-editor.js`) :
- la barre de menu blanche ajoutée en haut des pages quand JB est connecté : « c'est moche » ;
- le bouton Sauvegarder : pertinence à revoir, maintenant que l'assistant modifie les textes ;
- l'édition au survol, active en permanence : risque d'erreurs.
Piste de Yoan : un bouton crayon ; au clic, le pointeur devient un crayon et l'édition s'active, seulement à ce moment-là. À cadrer en fiche avant tout code.

- **Plaquette « Activités 2009 » de JB** (mail « Avis » du 23 novembre 2026, `PHOTOS ET ART 2 009.pdf`, 10 pages scannées) : voitures de l'écurie (proto et formule France Boulon, Ferrari F430 jaune, 106 rallye), expositions (golf de Pont Royal, Néoules, soirée Seven2one à Aix), course de côte Gémenos la Baume (lettre de l'ASA Alliance), coupures de La Provence. Rien sur le karting : matière pour le palmarès ou une page histoire, le jour où elle revient. Le lien « laisser un avis Google » du même mail est déjà sur l'accueil et l'Académie.

## Inscriptions de robots dans Supabase (11 décembre 2026)

Trois comptes jamais confirmés, adresses Gmail à points (`x.y.z…@gmail.com`), créés du 5 au 10 décembre, supprimés le 11 avec la page `admin/signup.html` (accord de Yoan). L'inscription reste ouverte côté Supabase (Authentication, « Allow new users to sign up ») : un robot peut encore appeler l'API directement. La couper demande de vérifier d'abord que le lien de connexion de Mon compte (`generate_link`, API d'administration) marche toujours sans elle.

## Boîtes mail : quitter l'ancien serveur (11 décembre 2026)

Certificat de la messagerie Plesk valable jusqu'au 3 mars 2027. Deux boîtes selon Yoan : celle de JB (jbemeric@) et celle de Jessica Emeric. Google Workspace : environ 8 € HT par mois et par boîte. OVH Zimbra Starter : 0,36 € TTC par mois et par boîte, domaine déjà chez OVH. Recommandation : Zimbra chez OVH. À décider par Yoan avant février 2027, migration avec l'informaticien ou par Claude Bureau.

## Anciens contenus de JB non repris (11 décembre 2026)

Source : le Google Docs privé de Yoan « Anciens contenus JB, archive.org » (copies archive.org de l'ancien blog unblog). Fiche `docs/chantiers/2026-12-11-reprise-anciens-contenus.md`.
- **Les 15 pages fixes du blog unblog** (Présentation, L'équipe, Palmarès, Nos voitures, Nos circuits, Partenaires, Association des Pilotes, Journées Circuit, Nos prestations, Particuliers, Promotions Noël 2012 ; Entreprises et Compétition vides) : matière pour la page de JB et le palmarès.
- **La page du club JB EMERIC sur pilotedudimanche.net** (texte recopié dans le même document) : idem.
- **« Le rallye de Monte Carlo »** (2020, survol en hélicoptère) : en base, caché, l'offre était « temporairement suspendue ».
