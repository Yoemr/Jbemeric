# Journal des décisions

Du plus récent au plus ancien. Une décision par entrée, avec sa raison.

Écriture libre par Claude, sans validation préalable. Résumé à Yoan en fin de chantier.

---

## 12 décembre 2026, Compétition karting refaite

### D-257, La page Compétition karting est refaite et réaffichée, offres à confirmer par JB

Yoan : « cette page peut passer en ligne, il restera à valider avec mon père les offres ». Nouvelle page `academie/competition-karting.html` tirée de l'aperçu validé : écran de départ avec la tour des programmes (P1 team et kart fournis, présélectionné ; P2 accompagnement en course ; P3 préparation, sur devis ; P4 séance de coaching, 340 € en 4 temps et 540 € en 2 temps plus licence 32 €), la section sur JB (karting 1986, BPJEPS, tracé jusqu'à la F3), « Ils ont été formés par JB » (trois pilotes et la photo de l'écurie Hommell), puis le devis. Styles dans `competition-karting.css`, rangés sous `.ck` ; tour dans `competition-karting.js`. L'alias `competition-karting` → `karting` est retiré du live-editor et de build-cache : les 18 anciens textes `karting__` de la base ne s'appliquent plus à cette page, qui n'a aucune ligne à son nom (vérifié dans Supabase). Plus de FAQ sur la page, le parcours qui la vérifiait est retiré. Prix et offres : tâche 11 de JB ; grille voulue par Yoan dans la fiche.

## 11 décembre 2026, tous les anciens articles réécrits

### D-256, Tout l'ancien contenu est réécrit ; JB garde, corrige ou cache avec son assistant

Yoan : « tout ce que tu peux réécrire, fais-le », et JB décide ensuite de garder et corriger, cacher ou supprimer. 27 articles affichés sont dans la nouvelle mise en forme (fiche `2026-12-11-reecriture-articles`), 7 réécrits restent cachés pour JB, les sources sans rien de durable restent cachées (calendriers, annonces, vœux). Les choix de JB de la tâche 20 sont appliqués (10 gardés, 6 masqués). Prix, dates et offres datées sont retirés des textes et posés en questions à JB (tâche 19). L'assistant ChatGPT de JB ne sait pas ouvrir une page d'article, dont le texte s'affiche par programme : il lit maintenant les articles par une table `articles` (`assistant.js`, outil `lire_ligne` dans `mcp.js`), corrige, cache ; il ne supprime pas, il cache et le dit à Yoan. Fusions renvoyées en 301 dans `_redirects`.

---

## 11 décembre 2026, un seul mail par jour pour JB

### D-255, Les tâches de Yoan arrivent dans le mail du soir

Yoan : « mon père reçoit trop de mails ». Une tâche créée (`_taches.js`) n'envoie plus de mail à JB ; ses nouvelles tâches du jour sont listées dans le mail du soir (`resume-quotidien.js`, 18 h à Gémenos), avec le nombre de celles qui attendent encore et le rappel « écrivez : mes tâches ». Sur le site d'essai, Yoan reçoit encore un mail par tâche. Essayé avec des données fictives : deux tâches du jour listées, une ancienne comptée ; aucune tâche nouvelle et rien d'autre, aucun mail.

## 11 décembre 2026, réécriture des articles

### D-254, Une adresse par article, une nouvelle page d'article, un pilote

Fiche `docs/chantiers/2026-12-11-reecriture-articles.md`. Yoan : tout réécrire, photos, référencement, aspect professionnel ; Claude écrit, JB relit ; photos de l'ancien WordPress ; doublons fusionnés ; pilote « Le transfert de charge ». Chaque article a maintenant son adresse (`/paddock/articles/<adresse>`, réécriture dans `_redirects`) : avant, Google ne voyait qu'une page pour tous. Page refaite (`article.css`, `article.js`), données Article, fil d'Ariane et FAQPage. Pilote caché en base, en attente de l'avis de Yoan.

## 11 décembre 2026, publications Google

### D-253, Le site publie chaque date de stage sur la fiche Google

Accord de Yoan après les quatre publications faites à la main par Claude Bureau. Fonction planifiée `publications-google` (4 h 20 UTC, production seulement), travail dans `_publications.js` : chaque date karting ouverte (Open) des 60 prochains jours reçoit une publication « Événement » (titre « Karting enfant, Circuit du Rove », heure de rendez-vous ou 10 h, fin 18 h, bouton Réserver vers `academie.html#dates`) ; une publication du site dont la date a disparu, est complète ou annulée est retirée. Est « du site » tout Événement dont le bouton mène à `jbemeric.com/academie.html`, donc les quatre faites à la main sont reconnues et ne sont pas doublées. Les autres publications ne sont jamais touchées, les passées restent. Aperçu sans écriture : `GET assistant google/publications`. API Google My Business v4 (`localPosts`), même jeton que les horaires. Banc local fait (doublon, retrait, publication étrangère, date passée) ; **l'appel réel n'est essayable qu'en production** : si l'aperçu répond « API non activée », il faut activer « Google My Business API » dans le projet Google Cloud.

## 11 décembre 2026, reprise des anciens contenus

### D-251, L'ancien blog unblog entre dans les Articles, rubrique Archives

Fiche `docs/chantiers/2026-12-11-reprise-anciens-contenus.md`. Yoan veut tout rassembler sur le site. Google ne connaît aucun ancien forum ; question posée à JB (tâche 16). Le blog `emericjb.unblog.fr` n'existe plus : Claude Bureau a recopié ses copies archive.org dans un Google Docs privé de Yoan (archive.org est refusé à Claude Code). 47 articles (2012 à 2018, dont 5 extraits) rangés dans `docs`, rubrique `archives`, date d'origine, adresse d'origine dans `keywords`, tirets cadratins remplacés. Yoan a choisi d'en publier 18 : vie de l'école (Téléthons, Ladies Driver, club Promotion Sport Auto, Franck Martinez), courses de JB en 2013, conseils de pilotage, salaire des moniteurs. Les 29 autres restent cachés (offres et prix de l'époque, Mitjet à vendre, litige d'assurance, extraits). Dans les 18 : anciens blocs de coordonnées retirés (fax, SIRET, Gmail personnel, adresse de Gémenos), ancien fixe remplacé par le portable. Import par une table de passage, supprimée aussitôt. Les 29 sujets du forum, copies des articles du blog, sont cachés.

## 11 décembre 2026, code source propre

### D-250, Les commentaires ne partent plus en ligne

Yoan : dans Chrome, le code source montrait nos commentaires de travail (dates, décisions, noms, échanges). `outil-dev/publication-propre.js`, dernière étape de la construction Netlify (les trois commandes de `netlify.toml`), retire les commentaires des `.html`, `.css` et `.js` servis, et des `<script>` et `<style>` en ligne, sur la copie de construction. Le dépôt garde ses commentaires. Sans dépendance ; hors de Netlify il exige un dossier de copie. Contrôles du 11 décembre sur une copie : arbre TypeScript identique avant et après pour 68 fichiers JS et HTML (contrôle négatif : une lettre changée est vue), 24 feuilles identiques une fois commentaires et blancs retirés, mêmes résultats de `parcours.js` qu'avant nettoyage, 183 Ko retirés. Échec de construction si un fichier JS ne se lit plus.

## 11 décembre 2026, référencement Google

### D-249, Référencement : anciennes adresses en 301, titres karting verrouillés, dates écrites dans le HTML

Fiche `docs/chantiers/2026-12-11-referencement-google.md`, audit par cinq agents, validée point par point par Yoan. Construit : 26 anciennes adresses WordPress karting et générales en 301 vers les pages neuves (`_redirects`), avec l'inventaire de ce qu'elles contenaient dans la fiche ; « karting » dans les grands titres de l'accueil et de l'Académie, et ces titres verrouillés (`data-jbe-verrou` : le mode édition ne les ouvre pas, la base ne les remplace pas, l'assistant refuse, demande de Yoan « JB proof ») ; libellés karting du pied de page ; une seule adresse par page (`pretty_urls = false`, accueil en « / ») ; menu et pied de page n'écrivent plus les pages masquées (`ROUTES.masquee()` interroge theme.css) ; noindex des adresses courtes ; vitesse (image prioritaire, place du menu, photos réduites à 1200 px à l'envoi) ; dates de stage écrites dans le HTML à chaque mise en ligne (`outil-dev/dates-html.js`, dessin commun `assets/js/date-carte.js`) ; Event complétés et limités aux dates affichées ; bouton du Palmarès vers l'Académie ; titre de la page Contact ; ancres écrites avec leur page. Pas de page par date (D-108 abandonné pour le karting). En attente de JB : les circuits et prix (point 2), les réponses de la FAQ (point 3).

## 11 décembre 2026, menu

### D-248, « Académie karting » regroupe les groupes ; le menu Groupes disparaît

Yoan. Sous-menu dans l'ordre : Karting enfant, Karting adulte, Compétition karting, Entreprises et CE, Colonies et centres de loisirs (`assets/js/nav.js`). « Vers la Compétition » (voiture) sort de l'académie et ira avec les chantiers voiture. Les entrées dont la page est masquée restent invisibles : demain, seuls Karting enfant et Karting adulte s'affichent. Vérifié à 1024 px.
## 11 décembre 2026, Paddock

### D-247, Le Paddock garde sa une ; forum ouvert à tous ; vidéos de la chaîne

Fiche `docs/chantiers/2026-12-11-paddock.md`. Yoan : Paddock et Événements montrent tous deux « À la une », d'un seul code (écrit par le chantier Événements), avec un habillage différent ; « le paddock est un hub social ». En attendant ce module, `paddock-une.js` lit la base comme `dates.js` (à venir, ni annulé ni clos, circuits à part : la jointure rendait une erreur 400 et la une n'avait jamais rien affiché). Retirés : l'agenda écrit à la main, le pavé « En chiffres », la BMW 325i HTCC de la une. Forum ouvert à tous sans compte (« c'est l'intérêt ») : écriture par la fonction `forum` (clé de service, champ piège, liens refusés, nom « JB EMERIC » réservé à JB connecté, qui reçoit l'étoile), plus d'écriture directe en base ; JB retire un sujet ou une réponse depuis la gestion (onglets Forum et Réponses). Vidéos : `videos-youtube?tout=1`, toute la chaîne. Menu Paddock : « Calendrier 2026 » devient « À la une ». Suite, réponses de Yoan : des 29 sujets d'avril 2026 (repris des anciens sites de JB, que Yoan veut tous transférer), les 6 qui parlent du Challenge ou de la BMW HTCC sont cachés (`visible` à faux, rien d'effacé), les tirets cadratins des 23 autres remplacés ; bandeau « Archives : sujets repris des anciens sites de JB » ; les messages du forum de la veille entrent dans le mail du soir de JB.

## 11 décembre 2026, mails aux familles et bon cadeau en PDF

### D-246, Rappel la veille, avis le lendemain, bon cadeau joint en PDF

Fiche `docs/chantiers/2026-12-11-mails-familles-et-bon-cadeau.md`, demandes validées par Yoan le 11 décembre. Une fonction planifiée (`mails-familles`, 16 h UTC) écrit aux familles des stages du lendemain (heure de rendez-vous, lieu, à apporter, fourni) et à celles de la veille (avis Google). Un mail par adresse, inscriptions payées ou confirmées, hors essais ; `events.rappel_le` et `avis_le` empêchent un second envoi. L'heure de rendez-vous devient une donnée du stage (`heure_rdv`, 10 h par défaut), réglée par JB dans le tableau de bord. Le bon cadeau acheté sur le site et le bon créé par JB avec une adresse partent avec un PDF : A4 paysage plié en carte, recto noir au logo, verso karting avec le code ; l'ancien verso voitures est abandonné. PDF écrit sans bibliothèque (le site n'a aucune dépendance npm). JB l'imprime aussi depuis le tableau de bord (« Imprimer le bon », accord de Yoan). Le texte « À apporter » et « Fourni » attend la confirmation de JB.

## 11 décembre 2026, périmètre rouvert

### D-245, Le périmètre s'ouvre de nouveau à la voiture, au Coaching, aux Événements et au Paddock

Yoan : « rouvre le périmètre et lance les deux conversations ». `coaching.html`, `evenements.html`, `evenement.html` et `paddock.html` rentrent dans `outil-dev/audit/perimetre.js` : leurs défauts font de nouveau échouer l'audit (5 fautes au moment de la réouverture, toutes dans `track-render.js` et `track.css` : tirets cadratins, trois images manquantes, 49 % de sélecteurs morts). Les pages restent masquées au public jusqu'à leur fin. Découpage validé par Yoan : une conversation « Socle voiture » (dates voiture fournie ou perso, calendrier filtrable, FAQ, avis, questions pour JB), puis « Stages » et « Track days » après validation du socle ; « Page Coaching » continue ; une conversation « Paddock », qui décide d'abord avec « Page Événements » laquelle garde « À la une » et le calendrier.

## 11 décembre 2026, ancien site hors de Google

### D-244, L'ancien WordPress n'est plus indexé ; horaires dans les données structurées

Constat sur le rapport Search Console : l'ancien sitemap `jbemeric.com/sitemap_index.xml` mène au sitemap du WordPress (ancien.jbemeric.com), qui livrait à Google des centaines de pages de l'ancienne offre (Ferrari, Porsche, boutique), toutes indexables, et la propriété « Domaine » couvre ce sous-domaine. Accord de Yoan : réglage WordPress « demander aux moteurs de ne pas indexer » (`blog_public` à 0, par WP Toolkit de Plesk). Les pages restent en ligne pour la règle finale de `_redirects`, avec `noindex, nofollow`, et `robots.txt` les laisse lisibles pour que Google voie ce noindex. Retour arrière : `option update blog_public 1`. Les deux anciens sitemaps ont été retirés de Search Console le 11 décembre (Claude Bureau) ; seul `https://jbemeric.com/sitemap.xml` reste. Données structurées : `openingHoursSpecification` lundi à samedi 7 h à 19 h, comme la fiche, depuis `site-data.js` (`identite.horaires`).

## 11 décembre 2026, horaires Google

### D-252, Les dimanches de stage s'ouvrent seuls sur la fiche Google

Demande de Yoan (relayée de Claude Bureau). Horaires standards de la fiche : lundi à samedi 7 h à 19 h, dimanche fermé. La fonction planifiée `horaires-google` (4 h UTC, production seulement) lit les dates confirmées (Open, Full) des 120 prochains jours, garde les dimanches, et les écrit en horaires exceptionnels aux heures du samedi. Google remplace toute la liste à chaque envoi : elle relit l'existant et renvoie tout ce qui a été saisi à la main (fermetures, fériés). Un jour fermé à la main l'emporte sur un stage. Un dimanche ouvert dont le stage a disparu est retiré. « En préparation » n'ouvre rien. Aperçu sans écriture : `GET assistant google/horaires`. Accès Google commun avec les avis dans `_google.js`.

## 10 décembre 2026, page Groupes

### D-243, Page Groupes refaite courte et remise dans le site ; devis de groupe sur la page Contact

Fiche `docs/chantiers/2026-12-10-page-groupes.md`. Yoan : « cette page n'a pas besoin d'être très développée, on a déjà tout dans Académie », penser à qui arrive par Google. Une section par public, chacune avec sa vidéo (la soirée des sponsors pour les entreprises, la piste de Poullaouen pour les colonies), les réponses de JB du 10 décembre, ses références et deux photos d'archives (accord de Yoan), une bande sur JB avec le palmarès à la une de l'Académie (`palmares-une.js`). Remise dans le site le même jour sur demande de Yoan : retirée des masquées (`theme.css`, `netlify.toml`), ajoutée au plan du site et à `perimetre.js` ; l'entrée Groupes du menu et du pied de page réapparaît d'elle-même.

Devis de groupe : sur la page Contact, un cadre « Votre devis personnalisé » (organisme, participants, période, lieu, budget ; organisme, participants et téléphone obligatoires) n'apparaît que pour les sujets Entreprise et Colonie. Mécanisme général de `contact-form.js` (`data-sujets`, `data-requis`, `data-requis-sujets`, `data-libelle`) : les réponses partent en tête du message, sans changement côté serveur ni base.

FAQ et avis ajoutés le soir même (demande de Yoan) : dix questions tirées des réponses de JB, rangées en base sous le tag `groupes` (contraintes `faq_tags_connus` et `avis_tags_connus` élargies, migration `outil-dev/migrations/2026-12-10-tag-groupes.sql` ; « Groupes » ajouté à `JBE_VOCABULAIRE.PAGES` pour le tableau de bord), et le bloc d'avis Google de l'Académie, même règle karting. Aucun avis Google ne parle d'entreprise ni de colonie : le mot de l'animatrice viendra quand Yoan l'aura.

Publiée depuis une copie de `main`, et non depuis la branche `claude/page-groupes`, qui portait par la branche d'essai le travail non validé d'autres conversations.

## 11 décembre 2026, passe SEO

### D-242, Passe SEO : données structurées, icône, plan du site, vitesse, titres karting

Fiche `docs/chantiers/2026-12-11-passe-seo.md`, tout validé par Yoan. Données structurées posées par un seul script (`assets/js/donnees-structurees.js`) depuis `site-data.js` et les dates (`dates.js`) : l'école, JB, chaque date de stage, le fil d'Ariane. Icône du site (trois barres sur fond jaune). Pages privées en `noindex` par en-tête Netlify et laissées lisibles dans `robots.txt` (sinon le noindex n'est pas vu). Plan du site daté par `outil-dev/plan-du-site.js` à chaque construction. Images avec largeur et hauteur, et `:where(img[width][height]) { height: auto }` dans `theme.css`. Vidéo d'accueil compressée (`presentation-fond.mp4`, 7,7 Mo au lieu de 44, originale gardée). Écran blanc du live-editor ramené de 1,2 à 0,4 seconde. Titres et descriptions : « stage de karting », les trois circuits (Trets, Rove, Brignoles), descriptions sous 155 caractères ; « Champion de France Formule Ford 1988 » retiré de la description du palmarès, non confirmé par JB.

## 10 décembre 2026, espace Mon compte

### D-241, Un espace « Mon compte » pour les familles, connexion sans mot de passe

Fiche `docs/chantiers/2026-12-10-espace-compte-client.md`, maquette validée par Yoan (« Mon compte », dans le menu). Choix techniques :
- Connexion par lien reçu par mail : `compte.js` crée le compte de connexion s'il manque, fabrique un jeton à usage unique (Supabase `generate_link`, type magiclink) et l'envoie par Brevo ; `compte.html?lien=<jeton>` l'échange contre une session (`verifyOtp`). Aucun réglage d'adresses de retour chez Supabase n'est nécessaire.
- Une famille n'a aucun rôle et ne lit rien en direct dans la base : tout passe par la fonction `compte`, qui vérifie la session et ne rend que ce qui porte son adresse. L'éditeur et le menu de JB restent réservés au rôle administrateur.
- Table `contacts` (une ligne par adresse : nom, téléphone, enfants, choix pour les mails), qui servira aussi à Brevo.
- Une réservation peut employer plusieurs codes ; connectée, une famille emploie tous ses avoirs et bons d'un coup. `code_offert` retient la part offerte, qui ne compte pas comme payée pour les avoirs.
- Le menu remplace « Se connecter » par « Mon compte » ; JB peut aussi s'y connecter par lien, et y trouve « Ouvrir le tableau de bord ».

## 9 décembre 2026, bons et avoirs

### D-240, Un seul code en euros ; JB clôture ses stages et le site fait les avoirs

Fiche `docs/chantiers/2026-12-09-bons-et-avoirs.md`, feu vert de Yoan le 9 décembre (« ça nous empêche pas de coder »). Règles tirées des deux tableaux Excel de JB (V4, V7) :
- Barème validé pour la formule « Karting enfant, la journée » : 290, 240, 224, 204, 186, 179 € de 1 à 6 enfants, rangé dans `tarifs_formules.bareme_valide` tel que JB l'a envoyé.
- Avoir = ce que la famille a vraiment payé moins le prix du barème pour le nombre final d'enfants confirmés, jamais négatif. Un code offert ne compte pas comme payé ; un avoir employé, si.
- JB clôture le stage lui-même, après coup : Agenda, « Clôturer le stage et faire les avoirs », ou son assistant (`cloturer_stage`). Il voit le bilan avant. Une clôture ne se défait pas.
- Un avoir vaut un an (réponse de JB du 9 décembre) ; un bon n'expire pas.
- Un code a une nature (acheté, offert, avoir) et un solde ; il se déduit du prix à la réservation, PayPal encaisse le reste, et ce qui n'est pas employé reste sur le code.
- JB crée un code à la main (Clients, Bons et avoirs, « + Créer un code », ou `creer_code`) et le recopie sur un bon papier.
- Les journées à 195 € (Rove, Brignoles, de 10 h à 17 h, repas compris) sont rangées dans la même formule que le coaching de Trets à 290 € ; ce sont d'autres offres (tâche n° 8 de JB pour les nommer). JB, 9 décembre : pas d'avoir sur ces journées. Un stage dont le prix n'est pas celui du barème pour un enfant (290 €) ne donne donc pas d'avoir.

## 8 décembre 2026, publications

### D-239, Les vidéos de fond se lancent même quand les animations sont réduites

9 décembre 2026. Mail de JB : la vidéo du bandeau de l'Académie ne se lance pas dans Chrome. Reproduit : avec « effets d'animation » coupés dans Windows, le site gardait la photo (règle `prefers-reduced-motion` de `ROUTES.VIDEO_FOND`). Yoan : la vidéo se lance pour tout le monde. Restent sans vidéo : le téléphone (décision du 6 août) et une fenêtre de moins de 450 px de haut. La vidéo de l'accueil (45 Mo) avait son index en fin de fichier et ne pouvait démarrer qu'une fois téléchargée en entier : réenregistrée sans perte (`-movflags +faststart`), à reposer par le mode édition.

### D-238, Académie refaite, textes partagés entre pages, avis et vidéos automatiques

9 décembre 2026, fiche `docs/chantiers/2026-12-05-academie-formateur-et-journee.md`, maquettes validées par Yoan dans le canevas. Ordre de la page : haut de page, formateur et forfaits, niveaux et journée, dates, vidéos, avis, FAQ. Prix retiré du haut de page et de la barre de réservation (le prix reste sur chaque date). Footer compacté sur tout le site.

- **Texte partagé** : un élément qui porte `data-jbe-cle="nom"` est rangé en base sous `commun__nom`, quelle que soit la page. Premier usage : `formateur-recit`, sur l'Académie et Compétition karting.
- **Avis** : `data-avis-regle="karting"`, avis Google 4 et 5 étoiles sauf ceux qui parlent d'une voiture ou d'un circuit auto (15 sur 32 au 9 décembre, contre 5 avec l'ancien filtre « kart »). `data-avis-defile="6"` : six à l'écran, flèches pour la suite.
- **Vidéos** : fonction `videos-youtube`, flux public de la chaîne, titres contenant « kart », vidéos longues en premier. `site-data.js` reste en secours.
- **Photos des circuits** : colonnes `photo` et `photo_credit`, remplies depuis Wikimedia Commons (licences libres) chaque nuit et à la création d'un circuit par l'assistant. JB peut remplacer. Une date sans photo prend celle de son circuit.

### D-237, Moins de publications : rien d'inutile, consignes de l'assistant dans la base

Yoan : « Pourquoi faut-il toujours pousser pour lui envoyer des instructions ? On peut éviter de gaspiller des push ? » (le 7 décembre, une publication n'emportait que des notes). Deux changements :
1. Le crochet `pre-push` refuse une mise en ligne dont tous les fichiers sont sans effet pour un visiteur (`docs/`, `old/`, `.claude/`, `CLAUDE.md`, `outil-dev/` sauf `build-cache.js` et `contexte.js`). Contrôle négatif fait : avec un fichier du site dans l'envoi, ce refus ne joue pas.
2. Les consignes générales de l'assistant de JB sont dans la base, table `reglages_assistant`, clé `consignes` (migration `2026-12-08-reglages-assistant.sql`) : les changer ne demande plus de mise en ligne. `mcp.js` les relit au plus une fois par minute ; le code garde une copie de secours (`CONSIGNES_SECOURS`), servie si la base ne répond pas. Les tâches de JB étaient déjà dans la base (`taches_jb`).

## 6 décembre 2026, tableau de bord

### D-236, Dans le tableau de bord, une ligne ouvre la chose

Une ligne d'Aujourd'hui ou de la fiche d'un client est un bouton qui ouvre la chose précise (le message, le jour du stage), par les adresses de D-235. La fiche d'un client met ses moyens de le joindre en grand. Toutes les tailles de texte du tableau de bord montent d'un cran (base 17 pixels), pour JB.

Sur téléphone, chaque ligne d'une liste devient une carte avec toutes ses colonnes. Dans un formulaire, seul le milieu défile : les boutons restent visibles et rien n'apparaît sous eux.

### D-235, Les écrans du tableau de bord dans le ChatGPT de JB, et les ponts

Yoan : « transformer l'interface de son GPT pour que ça ressemble presque à un logiciel », puis « ce serait bien qu'il y ait des ponts », puis « tout seul, c'est validé, construis ». Une seule ressource d'écran (`ui://widget/jbemeric.html`) dessine accueil, agenda, stage, messages et l'aperçu d'un mail ; l'accueil s'ouvre au premier message de chaque conversation. Les boutons passent par `geste_ecran`, invisible du modèle et protégé par un jeton que seul l'écran reçoit : un clic de JB sur l'écran vaut confirmation, comme dans le tableau de bord, et chaque geste s'annule par le journal. Un mail garde la règle de l'aperçu, le bouton Envoyer étant le oui de JB. Ponts : adresses précises dans le tableau de bord, et liens `chatgpt.com/?q=` qui ouvrent l'assistant avec la demande écrite. Fiche `docs/chantiers/2026-12-06-chatgpt-ecrans.md`.

### D-234, Le tableau de bord passe en clair, avec le menu et le fond du site

Yoan, 6 décembre : « Essaie de rendre le dashboard plus lumineux. Mon père préfère. » Un premier essai tout blanc a donné du blanc sur blanc ; un second, fond jaune, était « beaucoup trop agressif ». Retenu : « le menu et le body, tu peux garder ceux du site ». Le menu du tableau de bord reprend celui du site (bleu nuit `#040a1e`, onglet actif bleu `#0A3D91`, nav.css), le fond de page le beige du site, un ton plus soutenu (`#E8E5DD` au lieu de `#F3F2EF`, Yoan : « on ne voit pas très bien la différence entre le blanc et le beige »), les cartes sont blanches avec une ombre légère (`--g-ombre`), le texte bleu nuit. Le jaune est réservé aux boutons et aux remplissages ; chiffres, liens et onglet choisi prennent le bleu du site (`--g-accent`). Toutes les couleurs de `gestion.css` passent par les variables de `:root` (les blancs translucides sont devenus `rgba(var(--g-encre), a)`) : changer de thème se fait à un seul endroit. La barre du haut et la barre de filtres des listes portaient la même classe `g-barre` : la seconde déformait la première (logo coupé à gauche, marge). Elles sont séparées (`body > .g-barre`, `.g-page .g-barre`). Le site public ne change pas.

### D-233, Écrire aux familles d'un stage

Dans l'écran d'un stage (Calendrier), « Écrire aux familles » : JB tape son texte, voit le mail final (combien de familles, objet, texte mis en forme), puis l'envoie. Un mail par famille (adresse des inscriptions payées ou confirmées, une fois même pour deux enfants) : personne ne voit l'adresse des autres. Même mise en forme que les réponses aux messages (« Bonjour, », politesse, signature, familiarités retirées). Site d'essai : un seul mail, à `EMAIL_YOAN`, avec la liste des familles qui l'auraient reçu. Parité assistant : outil `ecrire_aux_familles` (et `faire_action`), avec le même code de confirmation qu'une réponse. Aucune trace des mails de groupe n'est rangée en base pour l'instant.

## 5 décembre 2026, tarifs et réponses

### D-232, Le tableau de bord s'organise en quatre espaces

Yoan : « On ne peut pas empiler les onglets comme ça ; cette partie devrait ressembler à une application. » Aujourd'hui, Agenda, Clients, Réglages remplacent les neuf onglets ; un nouvel onglet se range dans un espace au lieu d'allonger la barre. Les dates se créent depuis des modèles (table `modeles_dates`), une date s'ouvre avec ses inscrits, les clients sont regroupés par adresse. Fiche `docs/chantiers/2026-12-05-tableau-de-bord-application.md`.

### D-231, Le prix d'une place se calcule à partir des coûts de JB

Yoan, 4 décembre : un barème fixe ne couvre pas tous les cas, il faut un calcul que JB règle et une proposition qu'il valide. `assets/js/tarifs-calcul.js` (un seul calcul pour le tableau de bord, l'assistant, et plus tard la réservation et les avoirs) : (frais fixes + marge par journée) ÷ nombre d'enfants + frais par enfant + marge par enfant, arrondi à l'euro, sous un plafond, jamais plus cher avec un enfant de plus. Table `tarifs_formules` ; départ tiré de son barème (127 € et 168 €), à remplacer par ses vrais coûts (tâche n° 5). Onglet « Tarifs » du tableau de bord et table `tarifs` de l'assistant ; valider un barème demande la confirmation de JB. Le barème validé ne sert encore à rien sur le site : il servira à la réservation et aux avoirs (fiche 2026-12-04-reservation-avoirs).

### D-230, Les réponses de JB depuis Outlook passeront par le site

Voie A de la fiche des messages, choisie le 4 décembre. Construite et éteinte : il manque une clé Brevo autorisée à créer le webhook de réception (acquis 2.33).

## 4 décembre 2026, l'assistant et le tableau de bord

### D-229, Yoan confie des tâches à JB par son assistant

Yoan, 4 décembre : « que ChatGPT propose des tâches à mon père », et pour une tâche technique, que ChatGPT la fasse « de A à Z sur son navigateur ». Table `taches_jb`, outils `taches_en_attente` et `mettre_a_jour_tache`, mode `agent` qui passe par le mode agent de ChatGPT. JB ne fait que se connecter ; l'assistant ne tape ni ne demande jamais un secret. Yoan est prévenu par mail à chaque changement d'état. Fiche `docs/chantiers/2026-12-04-taches-pour-jb.md`. Complété le même soir : un onglet « Tâches » en tête du tableau de bord, un bouton « Faire maintenant » par tâche qui ouvre ChatGPT en mode agent avec la tâche écrite, et un compte rendu que l'agent remplit lui-même sur `admin/tache.html` (lien signé, à usage unique).

### D-228, JB répond aux clients depuis le site, et la réponse est mise en forme

Yoan, 4 décembre : répondre depuis le site, voir l'historique, « que ça garde une formulation très pro […] il faut se protéger de mon père ». Une seule voie d'envoi (`netlify/functions/_messages.js`), utilisée par l'onglet Messages (fonction `message-repondre`, réservée à l'administrateur) et par l'assistant (`lire_conversation`, `repondre_message`). Le texte de JB passe par `texte-propre.js` ; « Bonjour <prénom> », « Bien cordialement » et la signature sont posés par le site ; « salut », « bises », les majuscules criées et les « !!! » sont retirés. **Rien ne part sans un aperçu du mail final** : un second clic dans l'onglet, un code de confirmation lié au texte exact pour l'assistant. Chaque envoi est rangé dans `messages_echanges` et le message passe en « Répondu ». Sur le site d'essai, la réponse va à `EMAIL_YOAN`, jamais au client, et rien n'est écrit.

### D-227, Tout ce que l'assistant sait faire se fait aussi à la main

Yoan, 4 décembre : « chaque fois que tu permets une action à l'IA, il faudrait aussi améliorer le dashboard pour que ce soit fait manuellement ». Toute table ou colonne ouverte en écriture à l'assistant (`TABLES` de `netlify/functions/assistant.js`) a son équivalent dans la gestion (`admin/gestion.html`). Premier écart comblé : l'onglet **Circuits** (`gestion-circuits.js`, créer et modifier, sans suppression puisque des dates s'y rattachent).

## 3 décembre 2026, les crédits Netlify et la bascule

### D-226, jbemeric.com passe sur le nouveau site, dans l'équipe Netlify payante

Demande de Yoan du 3 décembre : « on en finit avec la migration » et réunir le site avec GymBro sur l'offre Personal (9 $ par mois, 1 000 crédits). Nouveau projet `jbemeric-site` importé du dépôt, variables recopiées (secrets recollés par Yoan depuis leurs sources, clé Supabase legacy `service_role`). Domaine principal `jbemeric.com` sans www : c'est celui que Netlify a retenu et celui de l'ancien site, donc celui que Google connaît. WordPress déplacé sur `ancien.jbemeric.com` (constantes `WP_HOME` et `WP_SITEURL` de `wp-config.php`, par WP-CLI). DNS OVH : `@ A 75.2.60.5`, `www CNAME jbemeric-site.netlify.app`. Messagerie inchangée. Détail et contrôles dans la fiche de migration, section 13.

### D-225, Une mise en ligne sur main coûte 15 crédits ; la branche est gratuite

Mail de Netlify du 3 décembre : 50 % des 300 crédits du cycle (18 novembre au 17 décembre) consommés. Une mise en ligne en production coûte 15 crédits, les pushes de branche ne coûtent rien (docs Netlify, « How credits work »). La règle d'août, « 300 publications par mois », était une erreur de lecture : c'est 20 mises en ligne par cycle. Onze pushes sur `main` depuis le 18 novembre, soit 165 crédits. Sur l'offre gratuite, crédits épuisés veut dire site en pause jusqu'au cycle suivant.

Validé par Yoan le 3 décembre (« je suis toutes tes propositions ») : branche poussée librement ; une mise en ligne sur `main` par jour au plus ; 30 crédits gardés pour la bascule. Le crochet `pre-push` ne regarde plus que les pushes vers `main` et applique ces deux limites ; `deploiements.js` compte en crédits sur le cycle. Contrôles faits : push vers `main` refusé (3 déjà partis aujourd'hui), push de branche accepté. Remplace D-224. CLAUDE.md section 3 bis réécrite.

## 29 novembre 2026, les avis Google et TripAdvisor

### D-224, Le garde-fou de trois publications par jour est suspendu

Yoan, 29 et 30 novembre 2026 : « tu peux push sans limite », puis « pas de garde-fou, on est large, continuons de push ». Le crochet `outil-dev/hooks/pre-push` reste en place et le compteur continue de compter ; les publications passent par `git push --no-verify` jusqu'à ce que Yoan rétablisse la limite. Le plafond de 300 par mois reste le seul vrai plafond (CLAUDE.md section 3 bis).

### D-223, Le menu mène à l'ancien site pour les pages pas encore refaites

Validé par Yoan le 29 novembre 2026 (fiche `2026-11-29-migration-jbemeric-com.md`, section 5). Une page masquée qui a un équivalent WordPress réapparaît dans le menu et le pied de page avec une flèche ↗ et y mène : Coaching vers `/coaching-video/`, Événements vers `/calendrier/`, Paddock vers `/blog/`. La table est dans `routes.js` (`ANCIEN`), lue par `ROUTES.lien()` ; l'entrée porte `data-ancien` au lieu de `data-route` pour échapper au masquage. Compétition et Courses n'ont pas d'équivalent : elles restent cachées. `ROUTES.ANCIEN_SITE` passera de `https://jbemeric.com` à `https://ancien.jbemeric.com` le jour de la bascule. Contrôle négatif fait : une ligne retirée de la table, l'entrée disparaît.

### D-222, Plus aucun avis écrit dans la page, TripAdvisor par ses widgets officiels

Demande de Yoan : « je veux pas un truc fake », et ne jamais rien payer. Les trois cartes d'exemple (« [Vrai avis Google d'un parent…] ») étaient visibles sur l'accueil et l'Académie : retirées. Sans source, le bloc ne montre que le lien vers la fiche Google et le widget TripAdvisor ; le parcours qui exigeait des avis écrits en filet exige maintenant leur absence (contrôle négatif fait). Ceci renverse D-120 sur le filet HTML des avis.

TripAdvisor : l'API Content est retirée depuis le 31 août 2026 et son successeur, Terra, n'a ni gratuité mensuelle ni arrêt automatique. Widgets officiels gratuits, collés tels quels : « Extraits d'avis » sur l'Académie, « Lire les avis » sur l'accueil. La note TripAdvisor n'est jamais écrite en dur ailleurs (conditions des widgets). Ligne ajoutée à la politique de confidentialité.

Google : on attend l'API Business Profile (gratuite, sans carte, tous les avis), demande n° 6-6149000041857 du 29 novembre, rappel le 10 décembre. Places API (D-219) reste le repli, avec carte. La réponse de `avis-google` est gardée sept jours au lieu de six heures. Fiche : `docs/chantiers/2026-11-29-avis-google-tripadvisor.md`.

---

## 12 novembre 2026, la boutique PayPal

### D-218, Réserver et payer une journée, offrir un bon cadeau

Fiche : `docs/chantiers/2026-11-10-boutique.md`. PayPal au lieu de Stripe, choix de JB (compte de l'association déjà ouvert). Le paiement en 4 fois sans frais est annoncé à côté des prix par le module officiel de PayPal, qui ne l'affiche que si le compte y a droit.

- **Serveur** : trois fonctions Netlify (`netlify/functions/`). `paiement-config` dit si la boutique est ouverte ; `paiement-creer` relit le prix en base, vérifie les places, enregistre la réservation ou le bon en attente, crée la commande PayPal ; `paiement-valider` encaisse côté serveur, compare le montant, passe la réservation « payee » (la jauge suit par le déclencheur) ou le bon « paye ». Clés dans les variables d'environnement de Netlify uniquement.
- **Navigateur** : `boutique.js` ouvre la fenêtre de réservation sur les cartes de dates (data-reserver, posé par dates.js) et celle du bon cadeau (data-offrir, bouton « Offrir une journée » de l'Académie). Conditions d'annulation reprises mot pour mot de la FAQ de JB, à cocher avant de payer. Un code de bon cadeau règle une date sans PayPal.
- **Bons cadeaux sans durée de validité**, comme le dit la FAQ de JB.
- **Boutique éteinte tant que les clés manquent** : « Réserver » mène au formulaire de contact, comme avant.
- **Dashboard** : onglets Réservations et Bons cadeaux.
- **Banc** `outil-dev/boutique.js` : neuf scénarios contre une fausse base et un faux PayPal (prix relu en base, date complète, montant encaissé différent, double validation, bon à usage unique), deux dans le navigateur. Contrôles négatifs faits sur le prix, le montant et la case des conditions.
- **Reste pour ouvrir** : migration appliquée le 19 novembre ; application PayPal Sandbox créée le même jour (compte de test Business). Ranger dans Netlify `SUPABASE_SERVICE_ROLE_KEY`, `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `PAYPAL_ENV=sandbox` ; un essai complet dans le bac à sable ; puis le passage en `live`.

---

### D-219, Les vrais avis Google, lus en direct

Demande de Yoan : « les vrais, pas de copier-coller ». Fonction `avis-google` : l'API officielle de Google (Places API, New) donne la note moyenne, le nombre d'avis, le lien de la fiche et les avis que Google publie (cinq au plus) ; réponse gardée six heures par Netlify. `avis.js` les affiche dans les blocs `data-avis-direct="google"`, filtrés par `data-avis-filtre="kart"` sur l'accueil et l'Académie, avec un lien vers chaque avis d'origine. Sans clé ou sans avis karting, le bloc garde ses cartes d'exemple. À fournir : `GOOGLE_PLACES_KEY` et `GOOGLE_PLACE_ID` dans Netlify. Trustpilot et TripAdvisor suivront, par leurs modules officiels, quand JB aura donné ses accès entreprise. Parcours permanent, contrôle négatif fait sur le filtre.

---

### D-220, Les emails de la boutique, par Brevo

Aperçu validé par Yoan le 19 novembre. `netlify/functions/_emails.js` : à chaque réservation payée (ou réglée par bon cadeau), un avis pour JB et une confirmation pour le client ; à chaque bon cadeau, un avis pour JB et le code pour l'acheteur. Envoi depuis jbemeric@jbemeric.com, réponses des clients vers emeric.jb@gmail.com, avis de JB vers emeric.jb@gmail.com (variables `EMAIL_EXPEDITEUR`, `EMAIL_REPONSE`, `EMAIL_JB` pour changer). Éteint sans `BREVO_API_KEY`. Un email qui échoue ne bloque jamais un paiement (contrôle négatif fait : sans cette protection, une panne de Brevo renvoyait une erreur au client alors que sa place était payée). Mis en service le 26 novembre : compte Brevo de JB, domaine jbemeric.com authentifié (DKIM et DMARC déjà présents chez OVH), expéditeur jbemeric@jbemeric.com, clé « Site jbemeric » limitée aux emails transactionnels dans `BREVO_API_KEY` (Netlify, secrète). Brevo désactive une clé restée 90 jours sans servir.

Essai PayPal Sandbox réussi le 19 novembre : réservation payée, place décomptée, visible dans l'onglet Réservations. Corrigé au passage : le dashboard affichait « Refusé par la base » après une création réussie (réponse 201 sans corps), ce qui faisait créer des doublons.

---

### D-221, Le formulaire de contact envoie depuis le site

Demande de Yoan du 10 novembre. Fonction `contact-envoyer` : le message est rangé dans la table `messages` (migration `2026-11-19-messages.sql`, appliquée) et envoyé à JB par Brevo, avec le visiteur en adresse de réponse. Un champ piège invisible écarte les robots. Si ni la base ni Brevo ne répondent, le formulaire retombe sur la messagerie du visiteur et le téléphone, comme avant. Onglet Messages dans le dashboard. Tests : trois scénarios dans `boutique.js`, un parcours dans le navigateur, contrôle négatif fait. Sans clé Brevo, les messages sont déjà rangés dans le dashboard ; l'email à JB part dès que la clé est dans Netlify.

---

## 12 novembre 2026, deux défauts du mode édition

### D-217, Le titre de l'accueil un mot par ligne, la barre d'édition trop courte

Signalés par Yoan sur une capture. **Le titre** : JB a changé le nom (« JB Emeric Apprendre à piloter, à tout âge »). Le live-editor reconstruit la mise en forme mot par mot et sautait les petits mots : chaque mot de l'accroche recevait sa propre balise <em>, que le CSS de l'accueil met à la ligne. `rebuildHTML` traite maintenant le cas courant d'un seul passage mis en forme collé au début ou à la fin : la partie en clair garde son nombre de mots, le passage prend le reste ; et deux mots voisins de même style sont fusionnés. **La barre** : décalée de la largeur de la barre de défilement, une mesure héritée du temps où body défilait ; elle va maintenant jusqu'au bord. Deux scénarios ajoutés à `outil-dev/admin.js`, contrôle négatif fait.

**Le défaut était fréquent** (Yoan). Relevé sur les vrais textes de la base, page par page : l'ancien éditeur cassait la mise en forme de trois éléments (titres de l'accueil et de l'Académie, introduction du palmarès), le nouveau d'aucun. `node outil-dev/admin.js --base=<site_content.json>` refait ce relevé à chaque session. **Les retours à la ligne collés se perdaient** aussi : l'enregistrement lisait textContent, qui ignore les <br> et les blocs créés au collage (« dès l'inscription !Dès réception », page Entreprises). `getPlainText` les garde, `rebuildHTML` les affiche en <br> quand aucune mise en forme n'est en jeu, et les retours d'origine du HTML restent quand JB n'en tape aucun. Le seul texte abîmé en base a retrouvé ses trois paragraphes.

---

## 10 novembre 2026, le « 32 » du titre de l'Académie

### D-216, Le texte d'origine d'un élément ne se relève qu'une fois

Signalé par Yoan : impossible d'effacer « 32 » ajouté au titre de l'Académie. Cause : au passage en mode édition, le live-editor balayait la page une seconde fois et prenait le texte déjà venu de la base (« L'ACADÉMIE JB EMERIC 32 », reconstruit avec deux balises <em>) pour l'original. Le garde-fou qui empêche de casser la mise en forme comparait ensuite à ce faux original, et remettait le texte à chaque effacement. Correctif : `data-orig-html`, `data-orig` et `data-orig-style` ne s'écrivent qu'au premier balayage. Le titre a été remis à « L'ACADÉMIE JB EMERIC » en base.

**Blocs gérés par le dashboard** (demande de Yoan, même jour) : dates, FAQ et avis portent `data-gestion="<onglet>"`. Le crayon ne les propose plus (deux endroits pour un même contenu, l'un écrasait l'autre) ; en mode édition, un bouton « Modifier dans le dashboard » ouvre le bon onglet, et chaque onglet du dashboard a un bouton « Voir sur le site » (option `voir`).

Nouveau banc `outil-dev/admin.js` : le mode édition joué dans un navigateur avec une session administrateur simulée (barre et lien Dashboard, enregistrement d'un texte, majuscules, effacement dans un titre mis en forme, fenêtre photo). Contrôle négatif fait sur le défaut du « 32 ».

---

## 10 novembre 2026, la protection d'écriture

### D-215, La fonction « papa proof » refaite

Demande de Yoan : le HTML et le CSS protègent déjà la structure, la police et les couleurs ; la fonction doit protéger l'écriture. L'ancienne `applyCasePattern` (avant avril) n'a jamais été dans le dépôt : seule la note de décision d'avril reste (`old/MEMOIRE-avril-2026.md`), qui l'avait réduite à la majuscule de début de phrase parce qu'elle cassait « KARTING ENFANT ».

`assets/js/texte-propre.js`, une seule fonction pour les textes des pages (live-editor.js l'importe) et les champs du dashboard marqués `propre: true` (formules, FAQ).

**La règle, sans seuil ni liste en dur** (Yoan, 10 novembre : un premier jet à « quatre mots, vingt lettres » était du bricolage). Un texte garde le modèle de casse de ce qu'il remplace, comme le disait le nom `applyCasePattern` : si le texte d'origine de l'élément est en capitales (« L'ACADÉMIE JB EMERIC »), ce que JB tape reste tel quel ; sinon, une phrase tapée sans aucune minuscule est un verrouillage oublié et repasse en casse normale. Les sigles et noms propres (JB, BPJEPS, Brignoles) s'apprennent dans les textes existants : ceux de la page pour l'éditeur, les lignes de la table pour le dashboard. Ensuite, pour tous : « !!! » devient « ! », trois points des points de suspension, espaces doublées retirées, espace insécable avant « ; : ! ? » sauf heures et adresses. Les avis clients ne passent pas par là.

Vérifié dans le navigateur (session admin simulée) et par un parcours permanent, contrôle négatif fait.

**Publication** : Yoan autorise les publications sans demander la semaine du 10 novembre (« on est large »), dans la porte des trois par jour.

---

## 7 au 9 novembre 2026, le dashboard karting et les retouches de l'Académie

### D-213, Formules et dates karting dans la fenêtre de gestion

Fiche : `docs/chantiers/2026-11-07-dashboard-karting.md`. JB crée, modifie et supprime ses formules (nom, prix, unité, places par date, ce qui est compris, vendable en bon cadeau) et ses dates karting (une formule, une date, un circuit ; nom, prix et places repris de la formule quand ils sont laissés vides). Une date en ligne remplace seule les cartes d'exemple de l'accueil et de l'Académie.
- **Base** (`outil-dev/migrations/2026-11-07-formules-karting.sql`) : natures `karting` et `groupe`, colonnes `description`, `places_defaut`, `bon_cadeau`, lecture publique des formules actives, `events.formule_id`, quatre formules de départ.
- **Coquille** : options `restreindre` et `completer` pour tous les onglets. Veille et Track-days retirés de la barre, fichiers conservés ; leurs parcours sont rangés comme masqués (`onglet:` dans parcours.js).
- **Mode admin vérifié** sur les sept pages du périmètre, session admin simulée : textes et images s'éditent et s'enregistrent. Corrigé : le bouton « Dashboard » menait à `admin.html`, qui n'existe pas ; la barre d'édition se proposait elle-même à l'édition ; les miniatures YouTube se proposaient au remplacement.

### D-214, Retouches de l'Académie demandées sur la planche

Titre des journées « Enfant ou adulte, choisissez votre journée » (JB n'aimait pas « Deux âges, une seule méthode ») ; la découverte électrique de 4 à 6 ans présentée comme une option ; les cinq niveaux en escalier de progression ; les dates en cartes de billet (case de calendrier, jauge des places, prix, bouton), partagées par l'accueil ; les vidéos en salle sombre, une grande et trois à côté.

---

## 6 novembre 2026, l'accueil vitrine et l'Académie de vente

### D-212, Les maquettes du canevas codées dans le site

Demande de Yoan : « tu codes les modifications du canevas ». Maquettes : planches « Accueil » et « Académie » du canevas Design (https://claude.ai/artifact/8wfbYs9fzyVpFPHkn9U79A), page « Accueil et Académie ».
- **L'accueil présente JB et ses activités.** Hero réécrit (vidéo éclaircie, « Jean-Baptiste Emeric, Apprendre à piloter, à tout âge »), bande de preuves sur une ligne, « Nos activités » en grandes cartes photo, calendrier, FAQ réduite à six questions (`data-faq-max`), bandeau d'appel jaune. Remplace la section Académie de D-211 (`#mirror-academie` retiré de l'accueil, `buildAcademieCards` ne sert plus).
- **Une carte par activité, pilotée par data-route.** Coaching et Stages ont déjà leur carte, masquée avec leur page (section 5 de `theme.css`) : les réafficher ne demande aucune retouche de l'accueil.
- **L'Académie vend le karting.** Ordre : hero (bouton Réserver), les deux journées développées (photo, quatre points, 195 €, deux boutons) et les cinq niveaux, le déroulé de 10 h à 18 h, les dates, le formateur et son palmarès, les vidéos, la FAQ, une barre de réservation collée en bas de l'écran.
- **Les dates viennent de la table events** (`dates.js`, nouveau). Tant qu'aucune date karting n'est à venir, la section montre trois cartes d'exemple « Événement à venir » (demande de Yoan, le site n'est pas ouvert au public) ; les vraies dates les remplacent dès que JB en saisit une.
- **Le palmarès de l'Académie suit la page Palmarès** (`palmares-une.js`, nouveau) : les résultats `highlight: true` de `site-data.js`. Les libellés des disciplines passent dans `site-data.js` (`palmaresCategories`), lus par les deux scripts.
- **Les niveaux portent un nom** : Débutant, Amateur, Confirmé, Avancé, Compétiteur. Les codes C1 à C5 sont retirés de l'Académie, des pages karting et de trois réponses de la FAQ en base (« ça fait très IA », Yoan).
- **Défilement libre** sur l'accueil et l'Académie : `snap.css` n'y est plus chargé, les sections sont plus hautes que l'écran.
- **Ce qui ne fonctionne pas encore s'affiche comme sur la maquette** (Yoan : « c'est pour qu'il ait un visu clair », le site n'est pas ouvert au public). Avis : trois cartes d'exemple sur l'accueil et l'Académie ; les blocs portent `data-avis-tague` et ne prennent que les avis tagués `academie`, les trois avis en voiture de la base n'y sortent pas. Playlists : un onglet réel, deux d'exemple.

---

## 5 novembre 2026, la section Académie de l'accueil

### D-211, Trois cartes et le formateur à la place des deux portes

Choisi par Yoan sur le canevas Design (https://claude.ai/artifact/8wfbYs9fzyVpFPHkn9U79A), après les pistes A à E : la section reprend deux blocs de la maquette d'accueil, « Trois façons de rouler » (cartes Karting enfant, Karting adulte, Groupes) puis la bande « Le formateur » (portrait, citation, diplôme, Volant Palmyr, lien vers le palmarès). L'accueil d'origine reste, Coaching, Track-days et Paddock masqués.

Construite par `sync-mirror.js` (`buildAcademieCards`) : enfant et adulte se lisent toujours dans `academie.html#parcours`, la citation dans `#jb-quote-formateur`, donc ce que JB change sur l'Académie se retrouve sur l'accueil ; la carte Groupes est écrite dans le script. Le tout reste dans `#mirror-academie` (`data-jbe-externe`), hors du balayage du live-editor : rien n'est décalé. Styles en fin d'`index.css`. Les règles des anciennes portes et du bandeau restent, mortes, à nettoyer.

---

## 5 novembre 2026, les réponses de JB

### D-210, Le site s'aligne sur les réponses de JB

Réponses : `docs/chantiers/2026-11-05-reponses-jb.md`.
- **Le titre** : « Champion de France 1988 » était faux. JB a remporté le Volant Palmyr en 1987 ; en 1988 il finit 9e du championnat de France de Formule Ford. Corrigé partout (pied de page, accueil, Académie, Karting adulte, miroir de l'accueil, palmarès de site-data.js).
- **Les niveaux C1 à C5** n'existaient pas (« je n'ai pas fait de niveau pour le moment »). Les critères inventés (« chronos stables à ±0,5 s ») sont remplacés par la proposition de JB, une phrase par niveau, à faire évoluer avec lui (carte blanche de Yoan).
- **Encadrement et piste** : JB est épaulé par l'équipe du circuit, la piste n'est pas forcément privatisée. « C'est JB ou personne » et « le circuit est fermé » sont retirés.
- **Circuits** : Brignoles en principal, le KIP pour certaines animations. Les « cinq circuits partenaires » sont retirés des pages et de la FAQ ; le chiffre devient « 6 pilotes au maximum ».
- **Prix et contenu de la journée** : 195 € enfant comme adulte, 10 h à 18 h, kart 4 temps, piste, encadrement, théorie, sept sessions, repas du midi.
- **Mentions légales** : éditeur et facturation par l'association Promotion Sport Auto, SIRET 397 750 779 00035, APE 9312Z, TVA non applicable.
- **Courses de karting** : « je ne le fais plus ». Page masquée (clé `courses`, section 5 de `theme.css`), sans suppression.
- Base : FAQ ordres 60, 120, 150, 210 réécrites, 160 masquée ; `palmares__img-93` et `-98` retirées (D-207).

Second passage, le même jour : pages Entreprises et Colonies (écrites par ChatGPT le 20 octobre) relues et alignées (circuits, assurance retirée, « circuit fermé » retiré, formules et exemple d'endurance à 390 € par équipe sur la page Entreprises) ; FAQ en base : questions sur C5 et la compétition masquées (ordres 30, 40, 140, 180), trois questions ajoutées (kart électrique de 4 à 6 ans, bon cadeau, pluie et annulation) ; « assurance » retirée de ce qui est fourni, JB ne l'a pas confirmée.

Restent à reprendre avec JB : les références clients (à citer après leur accord), l'équipement et l'assurance compris ou non, le lieu de la photo de kart de 1986, ses photos (sur OneDrive, que Claude ne lit pas).

---

## 13 octobre 2026, le palmarès revient, les vidéos aussi sur téléphone, trois offres de plus

### D-207, Le palmarès revient, avec une entrée de menu à lui

Mot de Yoan : « Il manque énormément de trucs, y a plus la page palmarès. » Masqué le 9 octobre avec le Paddock, dont il était un sous-menu. Le palmarès vend l'homme : il sort du Paddock et devient une entrée du menu, après Académie, et un lien du pied de page. Retiré de la section 5 de `theme.css` et du noindex (les articles du Paddock y restent), remis au sitemap et au périmètre de l'audit.

Sur téléphone, les trois chiffres et la citation du haut débordaient de 52 px : colonne de grille en `1fr`, qui ne descend pas sous la largeur de son contenu. Même remède qu'à l'Académie, `minmax(0, …)`.

Deux anciens envois de JB posaient une photo de kart de 1986 sur les années 2022 et 1987 (`palmares__img-93` et `palmares__img-98`, description « Karting National 1 », envoyés les 22 et 23 avril pendant que la numérotation des anciens contenus dérivait, D-198). Yoan a décidé de les retirer. Sauvegarde des deux lignes :

```
palmares__img-93 | .../uploads/1776845885301-1986-karting-nice.jpg | alt « Karting National 1 » | file_name voitures-course-1986-karting-jb-emeric.jpg | 2026-04-22T08:18:07Z
palmares__img-98 | .../uploads/1776924402394-1986-karting-nice.jpg | alt « Karting National 1 » | file_name voitures-course-1986-karting-jb-emeric.jpg | 2026-04-23T06:06:44Z
```

**Pas encore appliqué** : le 20 octobre, toute écriture par le connecteur Supabase expire avant d'atteindre la base (lecture normale, aucune requête bloquée, aucun déclencheur). Deux essais, puis arrêt (`CLAUDE.md`, deux tentatives). À refaire dès que le connecteur écrit de nouveau : `delete from site_content where id in ('palmares__img-93','palmares__img-98');`

### D-208, Les vidéos YouTube se voient sur téléphone, le lecteur ne se charge qu'au clic

Mot de Yoan : « Il n'y a plus les vidéos YouTube de sa chaîne. » Sur téléphone, la section était cachée (règle du 6 août : quatre lecteurs YouTube à télécharger pour rien). Chaque carte montre maintenant la miniature et un bouton de lecture ; le lecteur est posé au toucher ou au clic, sur tous les écrans. La section revient sur téléphone sans aucun poids à l'ouverture. Les styles de la grille passent dans `videos.css`, commune à toutes les pages.

### D-209, Trois offres de plus : entreprises et CE, colonies, courses

Mot de Yoan : « Le karting n'est pas fini. Il propose des comités d'entreprise, aucune page n'y figure. Il organise des événements karting comme des courses. Il fait des stages pour des colonies de vacances aussi. » Fiche : `docs/chantiers/2026-10-13-offres-karting.md`. Choix de Yoan : trois pages à leur adresse (`/groupes/karting-entreprise.html`, `/groupes/karting-colonie.html`, `/courses-karting.html`), menu Groupes (Entreprises et CE, Colonies et centres de loisirs) puis Courses, construction tout de suite avec les seuls faits sûrs, page Courses sans dates pour commencer. Les prix, tailles de groupe, âges, formats et références attendent les réponses de JB (questionnaire, section « Entreprises, colonies, courses »). Le formulaire de contact présélectionne le sujet par `?sujet=`.

---

## 9 octobre 2026, le site se limite au karting, et l'audit qui a suivi

### D-186, Tout ce qui n'est pas karting est masqué, rien n'est supprimé

Mot de Yoan : « Je voudrais qu'on se focus uniquement sur tout ce qui concerne le karting et rien d'autre pour l'instant. On va cacher le reste. C'est-à-dire que ça existe et ne le supprime pas, mais on ne le fait plus apparaître nulle part sur le site. Pour une raison simple : c'est qu'on va pas tarder à le déployer. »

Restent visibles l'accueil, l'Académie, le karting enfant et le karting adulte, plus le contact, la connexion et les pages légales. Masqués : Compétition, Coaching, Événements, Paddock, Palmarès, Bibliothèque, création de compte.

**Un seul réglage pour ce qui se voit**, la section 5 de `theme.css` : tout ce qui mène à une page porte `data-route`, une clé listée là-bas disparaît du menu, du pied de page, des pages et du miroir de l'accueil. Un attribut et pas une classe, parce que le live-editor calcule l'adresse des textes de JB à partir des classes. Rien n'est retiré de la page, pour ne pas décaler la numérotation des anciens contenus.

Ce que le réglage ne couvre pas, et comment le défaire, est dans `docs/chantiers/2026-10-09-site-karting-seul.md` : en-têtes `noindex` dans `netlify.toml`, `sitemap.xml`, sujets du formulaire de contact, deux réponses de FAQ sur la voiture passées à `visible = false` (le mécanisme prévu par D-117).

Le périmètre de l'audit suit ce qui se voit : `outil-dev/audit/perimetre.js`.

### D-187, Un ancien texte de base ne s'affiche que s'il ressemble au texte qu'il remplace

Trois textes de la base étaient affichés au mauvais endroit, en ligne : « 01 de compétition » dans le titre du palmarès de l'Académie, la description du parcours adulte sur la voie Karting enfant, « Karting, coaching, stages en voiture » sous le titre de l'accueil. Cause : `_legacyTextSanity` acceptait un seul mot commun, cherché comme morceau de mot, et tout texte court.

Règle : mots entiers, 40 % de mots communs, textes courts de longueur voisine. Les textes que JB a vraiment saisis restent appliqués, les trois dérives sont refusées. Un refus ne perd rien : la page montre son HTML, et la prochaine modification de JB s'enregistre sous l'identifiant stable.

### D-188, Rejouer la base pour voir ce que voit le visiteur

`outil-dev/visiteur.js`, cinquième outil. Dans le bac à sable cloud, jsdelivr et Supabase sont bloqués et le live-editor ne tourne jamais : un rendu local montrait le HTML, jamais la base. Le banc remplace le module supabase-js par un faux client qui rend un instantané, répond aux requêtes REST, et liste ce que la base remplace. C'est lui qui a montré D-187.

### D-189, Pas de vidéo sur téléphone, y compris celles posées par la base

Décision de Yoan du 6 août : « ne pas mettre ces vidéos sur la version téléphone ». `hero-video.js` l'appliquait au HTML, mais une vidéo posée par JB à la place d'une image passait outre. Un téléphone téléchargeait 45 Mo sur l'accueil, deux fois, 26 Mo sur l'Académie, trois vidéos sur Karting adulte dont une dans une section masquée. Le live-editor ne pose plus de vidéo de base sous 700 px de large, ni dans une partie masquée. L'accueil passe par `hero-video.js` comme les pages karting.

### D-190, Le document défile, plus body

`snap.css` posait `overflow-y: scroll` et `height: 100%` sur html et body. body devenait la zone qui défile : le clavier ne faisait rien tant qu'on n'avait pas cliqué, deux barres de défilement sous Windows, et `window.scrollY` restait à 0, ce qui décalait la barre d'outils du live-editor. Le snap est maintenant porté par html seul.

La dernière section ne défile plus en interne (D-028) : elle grandit avec son contenu. La moitié de la FAQ de l'Académie était invisible sans rien l'indiquer. Une zone aimantée plus haute que l'écran se parcourt librement.

### D-191, L'Académie de l'accueil lit la frise des voies

`sync-mirror.js` cherchait la section `#portes` d'`academie.html`, retirée le 14 août : depuis, l'accueil affichait un message d'erreur à 40 % d'opacité à la place de l'Académie. Il lit maintenant la frise, chaque voie porte sa photo (`data-photo`) et sa couleur (`data-porte`). Les portes se partagent la largeur à parts égales, une voie masquée laisse la place aux autres.

### D-192, La connexion existe sur téléphone et tablette

Le bouton « Se connecter » n'apparaissait qu'à partir de 1040 px, et le menu mobile n'en avait pas. JB ne pouvait pas se connecter depuis son téléphone. Il est dans la barre dès 700 px et dans le menu mobile en dessous, et le live-editor le remplace par « Déconnexion » une fois connecté.

### D-193, Le rôle d'administrateur se lit dans app_metadata

Trouvé par l'audit d'exécution. `est_admin()`, la policy de `site_content`, le live-editor, la fenêtre de gestion et le tableau de bord lisaient le rôle dans `user_metadata`. Supabase laisse l'utilisateur écrire lui-même ces métadonnées, à l'inscription comme après. N'importe qui pouvait donc se créer un compte avec `role: admin` et réécrire les textes du site, la FAQ, les avis et les événements, script compris, puisque le live-editor injecte `site_content` en HTML. L'avis de sécurité de Supabase le signalait en erreur. Un seul compte existait, rien n'a été abusé.

**Appliqué en base le 10 octobre, dans cet ordre, pour ne pas enfermer JB dehors** : son rôle recopié dans `app_metadata`, que seul le serveur écrit ; `est_admin()` lit `app_metadata` ; la policy de `site_content` passe par `est_admin()` comme toutes les autres tables ; `handle_new_user()` donne `client` à toute inscription. Contrôle négatif dans une transaction annulée : un jeton `user_metadata.role = admin` est refusé (42501), un jeton `app_metadata.role = admin` écrit.

**Conséquence pour JB** : une déconnexion puis une reconnexion, une seule fois, pour que son jeton porte le nouveau rôle. La règle de `docs/07` section 4, qui recommandait `user_metadata`, est corrigée.

### D-194, L'écran blanc du live-editor a un délai maximal

Le live-editor cache la page le temps de charger les textes de la base. Sans réponse de Supabase, la page restait blanche indéfiniment, et 7,5 secondes si la base répondait en erreur. Elle s'affiche maintenant au plus tard à 1,2 seconde. Au pire, le visiteur voit le texte du HTML puis celui de la base le remplacer.

### D-195, Le lien « mot de passe oublié » demande enfin un nouveau mot de passe

Le parcours s'arrêtait à l'envoi du courriel. Le lien reçu connectait JB en silence sur la page de connexion, sans rien changer à son mot de passe. La page de connexion affiche maintenant un champ « Nouveau mot de passe » quand on y arrive par ce lien, et l'enregistre. Ce n'est pas une section nouvelle : c'est la fin d'un parcours qui existait à moitié.

### D-196, Ce qui reste à Yoan dans l'audit d'exécution

- **Le formulaire de contact n'envoie rien lui-même** : il ouvre la messagerie du visiteur (D-082). C'est désormais le seul chemin de réservation du site karting. Netlify Forms le ferait sans serveur, cent messages par mois gratuits. À trancher.
- **Aucune page 404 propre au site.** Une adresse fausse affiche la page anglaise de Netlify. La créer demande son accord, c'est une page.
- **Les inscriptions de compte restent ouvertes côté Supabase**, même si la page est masquée. Elles ne donnent plus aucun droit (D-193). Les fermer se fait dans le tableau de bord Supabase, Authentication.

### D-197, Le stockage, trois vues et les brouillons fermés aux anonymes

Trouvé par l'audit de la base, appliqué le 11 octobre avec contrôle négatif dans une transaction annulée.

- **Stockage `media`** : un visiteur anonyme pouvait déposer et remplacer n'importe quel fichier, dont la vidéo du hero. Le live-editor envoyait avec la clé publique, les règles avaient dû suivre. Dépôt et remplacement passent par `est_admin()`, le live-editor envoie avec le jeton de session de JB. **Jusqu'à la publication du code, un envoi de photo par JB échoue**, l'ancien code utilisant encore la clé publique.
- **Vues `inscriptions_view`, `event_chiffres`, `veille_file_utile`** : créées par postgres, elles ignoraient les règles des tables qu'elles lisent. Données personnelles des inscrits et marges des événements lisibles par l'API publique. Passées en `security_invoker`. `offres_publiques` reste publique, c'est voulu.
- **`events_public_read`** ne laisse plus lire les dates en préparation.

### D-198, Le live-editor ne renumérote plus à chaque balayage

Les anciens contenus sont rangés sous un numéro d'ordre attribué au premier balayage de la page. Un second balayage (passage en mode édition, miroir arrivé après coup) repartait de 1 : en mode édition, la vidéo du hero de l'accueil se posait sur la porte Karting enfant, puis s'enregistrait en base. Les numéros ne valent plus qu'au premier balayage ; un élément découvert plus tard reçoit son identifiant stable. Le contenu recopié par le miroir (`data-jbe-externe`) n'est plus éditable sur l'accueil, il se modifie à sa source. Un ancien texte dont les nombres diffèrent du texte qu'il remplace est refusé.

### D-199, Le grand écran est défini une seule fois, avec une hauteur

Un téléphone tenu à l'horizontale fait 844 px de large : il passait le seuil de 700 px et chargeait les 45 Mo de l'accueil. `ROUTES.GRAND_ECRAN` dans `routes.js` exige aussi 600 px de haut, et `hero-video.js`, `videos.js`, le live-editor et `academie.css` lisent cette même définition. Une tablette reçoit toujours les vidéos : à trancher par Yoan.

### D-200, Les vidéos de fond suivent la préférence « réduire les animations »

Un visiteur qui l'a demandé à son système recevait quand même les vidéos en boucle, le halo qui pulse sur l'accueil et le défilement animé. `ROUTES.VIDEO_FOND` (grand écran, animations non réduites) remplace `GRAND_ECRAN` dans `hero-video.js` et le live-editor : ce visiteur suit le chemin du téléphone, image d'attente comprise. `videos.js` garde `GRAND_ECRAN`, une vidéo YouTube ne démarre qu'au clic. Section 6 de `theme.css` : animations d'un instant, défilement sans animation. Vérifié dans Chromium : aucune requête vidéo avec la préférence, la vidéo de l'accueil sans elle.

### D-201, Un plancher de contraste pour les petits libellés

Sept textes étaient sous 3 pour 1 (le sur-titre de la FAQ claire à 2,2), une vingtaine entre 3 et 4,5. Plancher appliqué règle par règle, couleurs seulement : blanc à 60 % et jaune à 70 % sur fond sombre, noir à 60 % sur fond clair, or `#946200` sous 24 px et `#A86F00` au-dessus sur fond clair (bloc formateur de l'Académie). `--ink-mute` de `karting.css` passe à 60 %, une ligne pour six règles. Les tailles de 7 et 8 px restent, notées dans `docs/08`.

### D-202, Le voile du hero de l'Académie passe du côté du texte

Sur ordinateur, le dégradé était opaque à droite, où il n'y a rien, et transparent à gauche, sous le titre et l'accroche : des mots disparaissaient sur les casques blancs. `--hero-overlay` va maintenant de la gauche vers la droite.

### D-203, La description d'image enregistrée en base n'est pas branchée

L'audit proposait que le live-editor applique `alt_text` aux photos remplacées par JB. Relevé en base : sur 11 descriptions du périmètre, la plupart sont le titre de la section suivi de « JB EMERIC », ou la description de l'ancienne photo recopiée par la fenêtre d'envoi. Les appliquer dégraderait l'affichage. Trois photos remplacées gardent donc une description fausse (podium de 1991 décrit comme une salle de briefing). Décision à Yoan : écrire les vraies descriptions, puis brancher la lecture.

### D-204, Contact, confidentialité, référencement

- Le bloc « Boutique en ligne · Paiement 4× sans frais » de la page Contact menait à un domaine mort. Il porte la clé `boutique`, ajoutée à la section 5 de `theme.css`.
- La politique de confidentialité ne parle plus de stages, de track-days ni d'inscription. Les vidéos YouTube passent par `youtube-nocookie.com`, ce qui rend vraie la phrase sur les cookies.
- Titre de Karting adulte : « Karting adulte · Formation C1 à C5 · JB EMERIC ». La page vers laquelle mènent `/karting` et `/karting-adulte` ne contenait pas le mot.
- Contact ajouté au sitemap ; `og:url` des deux pages légales alignés sur leur adresse réelle ; `og:url` posé sur les deux pages karting.
- Karting adulte : trois tournures antithétiques réécrites, « sud de la France » remplacé (docs/04, la géographie passe par les circuits), le renvoi à une « étape 01 » qui n'existe plus remplacé par la journée Découverte. Les anciens textes de base de ces zones restent refusés, vérifié au banc visiteur.
- La règle `ton-ia` reconnaît « cesse d'être X, devient Y » et « n'est pas X : Y », contrôle négatif fait.

### D-205, Clavier et lecteur d'écran

Le menu et les questions de FAQ disent s'ils sont ouverts (`aria-expanded`), Échap ferme le menu et rend le focus au bouton. Les commandes vidéo ont un nom (« Mettre en pause », « Activer le son », « Volume ») et le curseur de volume s'ouvre au clavier. Le champ actif du formulaire de contact a un filet jaune plein. Les liens vers les réseaux portent `rel="noopener"`. Le lien d'évitement et la balise `<main>` sont repoussés : envelopper les sections changerait l'adresse de tous les textes de JB.

### D-206, Ce qui est masqué ne se télécharge plus, et le filet de secours colle à la base

- **Filet de secours recuit.** Les blocs `jbe-content-cache` de l'Académie et de Karting adulte dataient d'avant le nettoyage du 8 août : si Supabase tombait, Karting adulte reprenait « une voiture de course à la clé », et le source portait encore la BMW du Challenge et un tiret cadratin. Recuits par `build-cache.js` lui-même, nourri d'un instantané de la base vérifié au caractère près (empreinte md5 identique à celle calculée par Supabase). Netlify continue de les recuire à chaque publication.
- **Images masquées en `loading="lazy"`** : une image en `display:none` se télécharge quand même, sauf en chargement différé. L'accueil ne demande plus la Porsche, la BMW ni deux miniatures à YouTube ; Karting adulte ne demande plus la BMW du pont. Un attribut, sans effet sur la numérotation du live-editor.
- **`avis.js` ne lit plus la base pour un bloc masqué**, même garde que `sync-mirror.js`.
- **Vidéos YouTube en `rel=0`** : les suggestions de fin de lecture restent sur la chaîne de JB.

Chaque point vérifié dans Chromium avec son contrôle négatif : l'attribut retiré, la requête revient ; l'ancien `avis.js` remis, la requête à la table revient.

---

## 11 août 2026, la barre de filtres, et de vraies dates sur le site

### D-183, Les cases en vrac deviennent des listes déroulantes

Mot de Yoan : « les tags mis en vrac comme sur le dashboard c'est dégueulasse. Tu vas me faire des catégories et des listes déroulantes. Et tu me mets tout sur une seule ligne. Tu vas même m'ajouter un champ de recherche. Un peu comme une mini base de données au final. »

Le nuage de pastilles prenait sept rangées avant même que le tableau commence. Avec 31 circuits, la liste des circuits à elle seule faisait trois lignes.

**Ce qui change, et ce qui ne change pas.** La déclaration d'un filtre est identique : `cle`, `titre`, `valeur(l)`, `nommer(v)`, `parDefaut`. Les valeurs sont toujours calculées à partir des lignes reçues, un filtre qui n'offre qu'une valeur ne se dessine toujours pas, et rien de coché veut toujours dire tout afficher. Seul l'affichage change. Un onglet qui déclare des filtres gagne la nouvelle barre sans une ligne à écrire.

**Le champ de recherche ne se déclare pas non plus.** Il cherche dans toutes les valeurs de la ligne, y compris celles des objets joints comme `veille_sources.nom` ou `circuits.nom`. Les identifiants sont écartés, ils ne veulent rien dire pour un humain. Une colonne ajoutée demain est cherchable le jour où elle arrive. Accents et casse ignorés, plusieurs mots dans n'importe quel ordre.

**Deux pièges du redessin, tous deux prouvés par un parcours.** Le tableau est reconstruit à chaque frappe et à chaque case cochée. Sans rappel du curseur, on ne pouvait taper qu'une lettre. Sans mémoire de la liste dépliée, on ne pouvait cocher qu'une valeur à la fois.

### D-184, Une source rattachée à un circuit donne son circuit à ses lignes

87 candidats sur 145 n'avaient ni pays ni nom de circuit, et c'étaient exactement ceux du Circuit du Var et de Lédenon. Le filtre pays s'ouvrant sur « France », les deux circuits de proximité de JB étaient masqués par défaut. 18 lignes visibles au lieu de 76.

`veille_sources.circuit_id` existait déjà et disait où se passe ce que la source publie. Rien ne s'en servait. Le déclencheur `veille_classer_ligne` le lit maintenant, et `veille_reclasser` fait la même chose sur l'existant, pour que rejouer la règle donne le même résultat qu'à l'insertion.

**Ce que porte la ligne l'emporte.** Un agrégateur qui nomme lui-même son circuit sait mieux que la source. La règle est un défaut, pas un écrasement.

### D-185, Les six dates affichées étaient toutes fausses, elles sont supprimées

Question de Yoan : « les photos dans la page event ne sont pas chargées ? C'est systématiquement les mêmes, c'est normal ? Ou alors c'est les events fictifs ? En ce cas supprime-les et tu me mets les prochains events réels et avec les photos. »

**Diagnostic.** Les photos se chargeaient. Les répétitions venaient du repli `imgForType` : trois des six dates n'avaient pas de photo, et le repli choisissait une image d'après un mot du type. « Caterham · Voiture perso » ne contenait aucun mot connu et tombait sur une photo de karting.

Et oui, elles étaient fausses : trois étaient les événements de travail marqués `source_veille = 'PROTOTYPE'`, trois étaient des lignes d'avant la remise à plat, dont deux plaçaient une Caterham au Circuit de Brignoles, qui est une piste de karting.

**Supprimées, aucune inscription ni aucun vote n'y était rattaché.** Les sept dates passées, déjà archivées, ne sont pas touchées.

**Remplacées par six vraies dates**, prises dans la veille, celles des deux circuits qu'elle lit directement chez eux : quatre au Circuit du Luc, deux à Lédenon. Date, circuit, région, photo et lien vers la page du circuit viennent tous de la source.

**Deux choses ne sont pas remplies, et ne le seront pas par moi.** Le prix, parce que le Circuit du Var n'en publie aucun et que celui de Lédenon est le tarif du circuit, pas celui de JB. Et la présence de JB à ces dates, qui est une information que seul lui détient.

**Le repli d'image montre désormais une voiture** et non un kart. Un track-day en voiture personnelle illustré par une photo de karting était le défaut le plus visible de la grille.

---

## 10 août 2026, tous les circuits, par une source qui les couvre déjà

### D-179, Un parseur par circuit était le mauvais chemin

Demande de Yoan : « il faut que j'aie vraiment tous les circuits ». Aller les chercher un par un demandait un parseur par site, exactement ce qu'il avait reproché la veille.

**Mesure d'abord.** Sur six sites de circuits testés, aucun ne publie de `schema.org/Event` sur sa page d'agenda. Trois domaines devinés ne répondent même pas. Paul Ricard a bien un agenda, `/fr/evenements`, mais sans donnée normalisée. Un par un, c'était quinze chantiers.

### D-180, Le calendrier existe déjà, et il est en JSON

`grandauto.fr` tient un calendrier de trackdays sous WordPress, et WordPress expose ses contenus en JSON sans authentification. Leur type `trackday` porte tout, déjà structuré :

```
td_date_debut, td_prix_min, td_prix_max, td_prix_texte, td_format,
td_statut, td_heure_debut, td_lien_source, td_places_restantes
+ les taxonomies circuit, pays, région, organisateur, type de roulage
```

**1701 dates dans leur base.** Mesure sur les 100 plus récentes : 19 circuits français, 33 dates sur 36 avec leur tarif, plus le Royaume-Uni, les Pays-Bas, la Belgique, l'Espagne, l'Allemagne et l'Autriche.

Après branchement : **147 dates, 31 circuits nommés**, contre 87 dates et 2 circuits auparavant.

Leur `robots.txt` n'interdit pas `/wp-json/`. Vérifié avant de lire.

### D-181, Ce que ça change dans le modèle

Jusqu'ici une source était le calendrier d'**un** circuit, et le circuit venait de la source. Un agrégateur en couvre trente. Le candidat porte donc désormais son circuit, son organisateur, son pays et sa région, et la source n'impose plus rien.

Les filtres lisent ces colonnes. Une source qui ne couvre qu'un circuit les remplit de la même façon, donc rien n'est cassé.

Le prix devient une colonne du tableau : c'est lui qui décide si une date vaut le déplacement.

### D-182, Deux réserves à dire clairement

**Une dépendance.** Si ce site ferme son interface, JB perd d'un coup trente circuits. Les deux sources directes, le Circuit du Var et Lédenon, restent branchées pour cette raison : elles ne dépendent de personne. Il faut les garder même si l'agrégateur fait doublon.

**Une donnée de seconde main.** Ce sont eux qui compilent, et ils compilent eux-mêmes depuis `europatrackdays`. Une date fausse chez eux devient une date fausse chez nous. Le lien vers leur page est conservé sur chaque ligne pour pouvoir vérifier, et le lien vers la source d'origine existe dans leurs données.

C'est le prix de « tous les circuits ». La décision appartient à Yoan, et elle se défait en supprimant une ligne de `veille_sources`.

---

## 10 août 2026, la norme d'abord, le cas particulier ensuite

### D-174, Le reproche était fondé

Mot de Yoan : « là on est typiquement dans l'exemple où on commence à gérer du cas par cas, ça ne me plaît pas comme approche, car il y a toujours des exceptions qui échappent aux règles. On réfléchit scalable et lois universelles. »

J'avais écrit un parseur propre à Wix, puis un second propre à Lédenon. Deux sites, deux codes, et la promesse implicite qu'il en faudrait un par circuit.

**La mesure a montré que je passais à côté d'une norme.** Les pages d'événement du Circuit du Var publient du `schema.org/Event`, celui que Google impose à tout site qui veut apparaître dans ses résultats d'événements :

```json
{"@type":"Event","name":"Roulage Auto",
 "startDate":"2026-09-13T08:30:00+02:00","endDate":"...",
 "location":{"name":"Le Luc","address":"Rte des Mayons, 83340 Le Luc"},
 "image":{"url":"..."}}
```

Tout ce que j'extrayais à coups d'expressions régulières était là, dans un format standard, lisible sans une seule ligne propre au site.

### D-175, La règle est devenue : la norme d'abord, le spécifique en secours

`veille_lire` essaie `schema.org` sur toute source et toute page. Le parseur déclaré n'est consulté que si la norme n'a rien rendu, et il est devenu facultatif.

**Conséquence, et c'est elle qui compte** : un circuit qui publie du `schema.org` rejoint la veille avec **une ligne dans `veille_sources` et zéro ligne de code**.

**Vérifié** : la page d'événement du Circuit du Var se lit correctement avec `parseur = null`, et avec un parseur inexistant. La norme suffit dans les deux cas.

### D-176, Ce qui reste irréductible, et il faut le dire

La mesure dit aussi l'inverse. Les pages d'événement du Var portent la norme, **son agenda non**, et **Lédenon n'en publie aucune**.

Un site qui ne publie rien de standard ne peut pas être lu par une loi universelle : il n'y a rien à lire. Le cas particulier ne disparaît donc pas, il est relégué au rang de secours, ce qui est la bonne place. Prétendre le contraire serait une promesse que le premier vieux site en ASP viendrait démentir.

### D-177, Les exceptions deviennent des lignes, pas du code

Second volet du reproche : « il y a toujours des exceptions qui échappent aux règles ». C'est vrai, et c'est une raison de rendre les règles modifiables sans migration, pas de renoncer à en avoir.

Les mots-clés de classement vivaient dans deux fonctions. Chaque circuit employant un mot nouveau demandait une migration. Ils vivent maintenant dans la table `veille_regles` : un axe, un motif, une valeur, une priorité, et de quoi dire si la règle lit le titre ou le résumé.

L'ordre est conservé, et il est explicite dans les priorités : le titre décide, le résumé n'éclaire qu'un titre muet.

**Contrôle négatif** concluant, à la deuxième tentative : « Journée club GT » et « Open pista » rendent « à juger », une ligne ajoutée les fait basculer en « roulage », son retrait les ramène à « à juger ». Aucune migration.

Le premier essai avait choisi « Session libre GT », qui contenait déjà le mot « libre » et matchait donc une règle existante. Un contrôle qui ne change rien ne prouve rien, troisième fois que je m'y reprends.

### D-178, Un piège de Postgres payé comptant

`<script[^>]*application/ld\+json[^>]*>(.*?)</script>` ne marchait pas : le bloc capturé allait jusqu'à la fin du document.

Dans les expressions régulières de Postgres, **si le premier quantificateur est gourmand, tout le motif le devient**. Mon `[^>]*` initial annulait le `.*?` qui suit. Remplacé par un découpage, qui ne dépend d'aucune subtilité.

---

## 10 août 2026, un deuxième circuit, et il publie ses prix

### D-170, Lédenon entre dans la veille

Mot de Yoan : « si il manque des circuits il va falloir les trouver et les mettre ». Le premier ajouté est Lédenon, sa page « Journées autos exclusives ».

Sa forme n'a rien à voir avec celle du Circuit du Var. Wix embarque du JSON, Lédenon sert du HTML échappé par son propre outil, avec un bloc par date : le jour, le mois en toutes lettres, un titre, un texte, un tarif. D'où un second parseur, `ledenon-awp`, déclaré par la source et non deviné.

**L'année n'est écrite dans aucun bloc.** Elle est dans le titre de la page, « Calendrier Journées autos exclusives 2026 ». Sans elle on ne peut pas dater, donc le parseur ne rend rien plutôt que de supposer.

**La page contient son calendrier deux fois**, vérifié en comptant les conteneurs : deux balises `main`, 26 blocs pour 13 dates. Le parseur dédoublonne et garde la version la plus renseignée.

### D-171, Cette source publie ce que la première cachait

Le Circuit du Var n'affiche aucun tarif, vérifié page par page le 10 août. Lédenon affiche le sien, et son texte avec :

> « 7 sessions de 30 minutes, alternées entre les GT/Berline et les formules. 20 véhicules maximum en piste. 300 € TTC pour les particuliers ou 300 € HT pour les TEAM, Entreprises ou associations. »

Le prix et le résumé rejoignent donc le candidat, et le formulaire de création arrive prérempli. Une source qui ne les donne pas laisse les cases vides : **un chiffre par défaut serait un chiffre inventé**, et c'est la faute du 8 août avec le numéro de téléphone.

**Contrôles négatifs**, deux, concluants : ne pas reprendre le tarif publié est nommé, et poser un tarif par défaut sur une source qui n'en publie pas est nommé.

### D-172, Le titre décide, le résumé lève un doute

Lédenon appelle ses trackdays « Journée auto exclusive ». Aucun de mes mots-clés ne s'y trouve, les quatre dates tombaient donc en « à vérifier », ce qui était le bon comportement par défaut.

Mais leur description dit : « pour réserver, rendez-vous sur l'onglet **roulage auto** ». La preuve était dans le texte, pas dans le titre.

La règle reste prudente et son ordre compte : **le titre commande, et le résumé n'est consulté que lorsque le titre ne dit rien.** Un résumé ne peut jamais contredire un titre explicite, seulement éclairer un titre muet.

Les quatre dates de Lédenon sont maintenant des trackdays en voiture perso, avec leur tarif.

### D-173, Un parcours qui compte les lignes par leur rang se casse au premier ajout

Le jeu d'essai est passé de trois à quatre dates. Trois parcours ont échoué, dont un qui lisait les lignes par indice.

Corrigé en repérant les lignes par leur texte. Un parcours qui dépend de l'ordre d'un jeu de données se périme dès qu'on l'enrichit, et fait perdre du temps sur une fausse alerte.

**Piège déjà payé, revu une troisième fois** : une expression régulière écrite dans un gabarit de chaîne perd ses antislashs à l'écriture. `\d+` devient `d+` dans le navigateur. `docs/07` section 2.7 le dit déjà, et je l'ai refait. `indexOf` reste la seule écriture sûre dans ces gabarits.

---

## 10 août 2026, l'onglet s'ouvre sur ce qui se vend

### D-167, Baptêmes et stages ne s'affichent plus

Mot de Yoan : « même en dehors des filtres, baptême et stage n'ont rien à faire ici ». Ce sont les journées du circuit, avec les voitures du circuit. JB n'a rien à y vendre.

L'onglet s'ouvre donc sur les trackdays en voiture perso et sur ce qui reste à vérifier. Sur les 83 dates du Circuit du Var, **13 s'affichent au lieu de 83**.

### D-168, Masqués et non effacés, et voilà pourquoi

Ne pas les collecter du tout aurait été plus simple. C'est le choix que je n'ai pas fait, pour une raison qui tient en une phrase : **si mon classement se trompe sur un titre, une date vendable disparaîtrait sans que personne ne le sache jamais.**

Le classement lit des mots dans un titre. Il a déjà failli se tromper sur « Mitjet Academy ». Un circuit qui écrirait « Journée pilotes » ou « Session libre GT » tomberait en « à vérifier », ce qui est prévu, mais un titre malheureux pourrait tomber en « stage ». Collecté et masqué, il se retrouve en un clic. Jamais collecté, il n'existe pas.

Le compte annonce ce qui est masqué, et le bouton « tout afficher » ramène tout. Rien n'est perdu, rien n'encombre.

### D-169, Un filtre peut arriver déjà coché

Quatrième chose que la coquille sait faire sans connaître aucun onglet : `parDefaut` sur un filtre pose ses cases à l'ouverture. Le bouton « tout afficher » les enlève, et elles ne reviennent pas tant qu'on ne change pas d'onglet.

Ça tient à une seule chose : `poserDefauts` n'est appelé qu'à l'ouverture d'un onglet, jamais au redessin. **Contrôle négatif** concluant : l'appeler au redessin fait échouer « décocher tout remet la liste entière ».

Au passage, une ligne de garde a été retirée. Elle protégeait contre ce cas précis, mais elle était morte dans le chemin réel, et mon contrôle négatif ne pouvait donc pas la mettre en défaut. Du code qu'on ne peut pas éprouver ne se garde pas.

---

## 10 août 2026, ce que le filtre doit vraiment dire

### D-164, La seule question qui compte est celle de la voiture

Reproche de Yoan : « tu me parles de baptême et de stage, mais moi ce que je veux savoir c'est les journées où on peut venir avec une voiture personnelle. On appelle ça un trackday dans le jargon. C'est pas du tout la même chose. »

Il a raison, et mes étiquettes noyaient cette distinction en la mettant sur le même plan que les autres.

**Le circuit emploie exactement les mêmes mots**, vérifié sur sa page : le titre dit « Trackday | Roulage libre | Circuit du Var | Automobiles », et la description « chaque mois, une journée de roulage libre autos est organisée par le circuit du Var, pour vous inscrire il suffit de nous renvoyer le bulletin d'inscription ». Trackday, roulage libre et voiture perso sont donc la même chose chez eux.

Les étiquettes disent maintenant qui fournit la voiture :

| Avant | Maintenant | Dates |
|---|---|---|
| Roulage libre | **Trackday, voiture perso** | 10 |
| Stage de l'école du circuit | Stage, voiture du circuit | 20 |
| Baptême | Baptême, voiture du circuit | 13 |
| Événement privé | Privé, fermé au public | 17 |
| À juger | À vérifier | 3 |

Et le filtre s'intitule « Peut-on venir avec sa voiture ? » plutôt que « Type d'événement ».

### D-165, En cas de doute, « à vérifier », jamais une étiquette confiante

« Mitjet Academy » tombait dans « stage » à cause du mot « academy ». Mitjet est autant un nom de série qu'un nom d'école, et les pages d'événement n'ont aucune description qui permettrait de trancher.

Le coût des deux erreurs n'est pas le même. Une étiquette fausse fait disparaître la date dès que JB coche « trackday », et le masquage ne se voit pas. Un « à vérifier » ne coûte qu'un coup d'œil, puisque le titre reste affiché à côté.

« academy » est donc retiré des mots qui font un stage. Trois dates passent en « à vérifier », ce qui est la réponse honnête.

Noté dans `docs/07` section 2.12.

### D-166, Le parcours garde le sens, pas seulement le mécanisme

Un parcours vérifiait que les cases filtrent. Un second vérifie maintenant **ce qu'elles veulent dire** : qu'une étiquette dit « voiture perso », qu'une autre dit « voiture du circuit », et que cocher le trackday garde les roulages et écarte les stages.

**Contrôle négatif** concluant : revenir aux étiquettes de jargon fait échouer sur « aucune étiquette ne dit qu'on vient avec sa voiture ».

---

## 10 août 2026, des cases pour filtrer la veille

### D-159, Un défaut trouvé en préparant les filtres

En regardant la répartition des titres pour dessiner le filtre, `Pilotage &amp; Baptême GT` et `Pilotage & Baptême GT` apparaissaient comme deux lignes distinctes.

Le sitemap est du XML et échappe l'esperluette, l'agenda est du JSON et ne l'échappe pas. Les deux parseurs produisaient donc deux titres différents pour la même date, et le dédoublonnage ne pouvait pas les rapprocher. **Trois dates étaient en double.**

Corrigé par une fonction de décodage appliquée aux deux extractions, et l'existant rattrapé en fusionnant les doublons, le plus ancien gardant la décision de JB.

### D-160, Le pays n'existait pas

`circuits.region` mélangeait des départements français et des pays : « Var (83) » à côté de « Espagne », « Belgique », « Italie ». Filtrer par pays était donc impossible.

Colonne `pays` ajoutée, remplie depuis `region`, et la région d'un circuit étranger remise à vide plutôt que de répéter le pays.

### D-161, Deux filtres que Yoan n'avait pas demandés, et qui coupent le plus

Le circuit ne dit ni la discipline ni le genre, mais son titre les dit en clair. Deux fonctions les lisent, et un cas douteux rend « à juger » plutôt qu'un classement inventé. Le titre reste affiché à côté, donc rien n'est masqué derrière une déduction.

Ce que ça vaut sur les 83 dates du Circuit du Var :

| Discipline et genre | Dates |
|---|---|
| auto, stage de l'école du circuit | 22 |
| **moto, roulage** | **20** |
| événement privé | 17 |
| auto, baptême | 13 |
| **auto, roulage libre** | **10** |

JB ne fait pas de moto, et les stages du circuit sont ceux d'un concurrent. Cocher « auto » et « roulage libre » ramène la liste de 83 à 10, celles qui l'intéressent vraiment.

### D-162, Les filtres se déclarent, et se construisent à partir des lignes

Un filtre déclare une clé, un titre, et de quoi lire la valeur d'une ligne. Les cases sont fabriquées à partir des lignes reçues, pas d'une liste écrite d'avance : une valeur nouvelle a sa case sans qu'on touche au code, et une valeur qui n'existe nulle part n'en a pas.

**Un filtre qui n'offrirait qu'un seul choix ne s'affiche pas.** Tant qu'une seule source est branchée, les cases pays et circuit resteront donc invisibles : elles ne filtreraient rien. Elles apparaîtront le jour où une deuxième source arrivera, sans intervention.

**Rien de coché veut dire tout afficher.** Le contraire ouvrirait l'onglet sur une liste vide.

Le filtre par date est à la maille du mois : la date brute ferait autant de cases que de jours.

**Contrôles négatifs**, trois, tous concluants : un filtre qui laisse tout passer est nommé, un filtre à un seul choix qui s'affiche quand même est nommé, et un bouton « tout afficher » qui n'efface pas les cases est nommé.

### D-163, Filtrer ne recharge rien

Les lignes sont déjà là. Cocher une case redessine à partir de ce qui est en mémoire, sans requête. Le compte annonce ce qui est masqué, et une liste vidée par les filtres le dit au lieu de laisser croire que la base est vide.

---

## 10 août 2026, retenir une date devient créer l'événement

### D-153, Un seul geste au lieu de deux, dont un à l'aveugle

Jusqu'ici « Retenir » fabriquait un brouillon nu : la date, le circuit, le titre du circuit, la photo, le lien. JB devait ensuite ouvrir l'onglet Track-days, retrouver la ligne parmi les autres, et y mettre le prix, le mode, les places et le résumé. Deux gestes, dont le second sans rien sous les yeux de ce qu'il venait de retenir.

Le bouton ouvre maintenant la création. En haut, ce que la veille sait déjà, rappelé et non ressaisi : le jour en toutes lettres, l'heure, le circuit, et un lien pour aller voir chez lui. En dessous, ce que JB seul sait.

### D-154, Le titre du circuit est un point de départ, pas une obligation

« Roulage autos » est ce que le circuit vend. Ce que JB vend, c'est un « Track-Day voiture personnelle ». Le champ est donc prérempli avec le titre du circuit et modifiable : c'est ce titre que lira un visiteur.

Le prix, lui, est demandé sans valeur de départ. Aucun circuit lu ne publie de tarif, vérifié page par page. Proposer un chiffre reviendrait à l'inventer, et un prix inventé finit dans un devis.

### D-155, Rien ne se publie par inattention

La mise en ligne est un interrupteur, à l'arrêt par défaut. Sans lui, l'événement reste en brouillon, invisible, au statut `Potential`.

**Contrôles négatifs**, trois, tous concluants après une reprise : mettre la valeur de départ à vrai fait échouer sur « la mise en ligne est cochée par défaut » et sur le corps envoyé ; ignorer le titre saisi est nommé ; retirer le rappel de ce qui est connu est nommé.

Le premier contrôle a d'abord été un coup dans l'eau : j'avais changé `defaut` dans la déclaration du champ, alors que cette valeur n'est jamais consultée quand le formulaire fournit la sienne. Le parcours est resté vert parce que rien n'avait changé. Refait sur le vrai levier. Un contrôle négatif qui ne modifie pas le comportement ne prouve rien, et c'est le genre de faux calme que `docs/07` section 2.1 décrit.

### D-156, La fonction complète au lieu de dupliquer

`veille_creer_evenement` est idempotente. Rappelée sur un candidat déjà retenu, elle met à jour l'événement existant au lieu d'en créer un second : c'est ce qui arrive si JB clique deux fois, ou revient sur une date pour la publier après coup.

**Vérifié dans la base**, avec le jeton d'un administrateur : premier appel, l'événement est créé complet, invisible ; second appel avec la mise en ligne, l'événement passe à `Open` et visible, le résumé est conservé, et il n'y a toujours qu'une seule ligne pour cette date.

Les deux événements d'essai ont été effacés : leur prix et leur résumé étaient de moi, pas de JB.

### D-157, Un formulaire qui n'appartient à aucune table

La coquille savait modifier une ligne de la table de l'onglet courant. La Veille a besoin d'autre chose : ses lignes sont des candidats, et le formulaire qu'elle ouvre crée un événement.

`JBE.formulaire({ titre, sous, champs, valeurs, surValider })` ouvre la même boîte avec les mêmes champs déclarés, et rend les valeurs à qui l'a demandée. Quatrième extension de la coquille de la même famille, après les actions, le pied et l'en-tête : elle ne connaît toujours aucun onglet.

### D-158, Les listes du métier sortent des onglets

`PAGES` était recopié dans `gestion-faq.js` et `gestion-avis.js`. `MODES` allait l'être dans `gestion-veille.js` en plus de `gestion-evenements.js`.

Deux copies d'un même vocabulaire finissent par diverger, et ce projet l'a payé trois fois avec la FAQ. Elles vivent maintenant dans `assets/js/gestion-vocabulaire.js`, chargé avant les onglets. Ce ne sont pas des détails de présentation, ce sont des mots du métier, et ils doivent rester identiques aux contraintes de la base.

---

## 10 août 2026, la règle de publication prend sa vraie forme

### D-151, Le budget est mensuel, le plafond du jour n'est qu'un garde-fou

Yoan a précisé : « ce que je paie c'est les 300 pushes par mois. Tu te démerdes pour en regrouper plein et en faire le moins possible par jour, pour qu'on puisse travailler tout le mois sans restriction. »

Ma fenêtre glissante de 24 heures était la mauvaise forme. Elle punissait la journée en cours pour les pushes de la veille au soir : à 2 h du matin le 10 août, treize publications du 9 occupaient encore la fenêtre, et le travail était bloqué jusqu'à 10 h 58 alors que le budget du mois était à 70 sur 300.

**Un jour calendaire, heure de Gemenos**, repart à zéro chaque matin, ce qui est la façon dont Yoan se le représente. Le vrai plafond est mensuel, et c'est lui qui refuse en premier.

Vérifié : le push de 22:50 UTC le 9 août tombe à 00:50 le 10 à Gemenos, donc la journée en compte bien une, et la porte s'ouvre.

**Contrôles**, sept cas, tous conformes : 3 dans la journée refuse, 300 dans le mois refuse, 299 dans le mois et 2 dans la journée passe.

### D-152, La bonne façon de travailler est de regrouper

Ce que le compteur dit maintenant, à chaque ouverture de session :

```
  PUBLICATIONS   1 / 3 aujourd'hui   70 / 300 en aout 2026
  EN ATTENTE     6 commits en local, qui partiront ensemble en une seule publication
```

Vingt commits qui partent ensemble coûtent une publication, pas vingt. C'est écrit dans `CLAUDE.md` et dans le refus du crochet, parce que c'est la phrase qui évite de refaire la journée du 9 août.

---

## 10 août 2026, le compteur de publications disait le contraire de ce qu'on lisait

### D-149, « 13 » n'était pas un nombre de commits

Yoan a lu « 14 / 3 dans les 24 h » et a demandé pourquoi on ne regroupait pas les commits en un seul. La question était juste, la réponse est que le nombre ne parlait pas de ça : il compte les publications **déjà parties**, pas le travail en attente.

Et sur le fond il avait raison : les commits en attente partent tous ensemble au prochain push, et ne coûtent qu'une seule construction. Les regrouper n'y changerait rien.

La ligne dit maintenant les deux, sans ambiguïté possible :

```
  PUBLICATIONS   13 deja parties sur 3 permises par 24 h   70 en aout 2026
  EN ATTENTE     5 commits en local, qui partiront ensemble et ne couteront qu'une construction
  PORTE FERMEE   prochaine publication possible a 2026-08-10 10:58 UTC
```

### D-150, L'heure de déblocage annoncée était fausse

En corrigeant l'affichage, l'outil s'est mis à annoncer 03:53. Faux : à 03:53 il resterait douze publications dans la fenêtre.

Il rendait « la plus vieille plus 24 heures », c'est-à-dire le moment où **une** publication sort. Ce qu'il faut, c'est le moment où le compte tombe sous le plafond : avec n publications et p permises, il faut que n − p + 1 sortent.

Corrigé, et éprouvé sur le cas réel : treize publications, trois permises, la réponse est 10:58 UTC, ce qui correspond au calcul fait à la main. Deux publications dans la fenêtre rendent bien « porte ouverte ».

Un outil qui annonce une heure de déblocage fausse est pire qu'un outil qui n'en annonce aucune : on l'attend pour rien.

---

## 10 août 2026, la veille se règle et fait le ménage

### D-143, Trois des données voulues ne sont pas publiées

Yoan voulait le prix, la description et l'indication « complet ». Vérifié page par page sur le Circuit du Var :

| Donnée | Ce que la source publie |
|---|---|
| Date, titre, photo, lien | présents et fiables |
| Prix | **absent**, aucun montant, aucun euro dans la page |
| Description | le champ `about` existe et il est **vide** sur tous les événements ouverts |
| Complet | le drapeau `soldOut` vaut **`true` partout**, y compris sur des dates de septembre |

Le dernier point est le plus important. Le circuit prend ses réservations en dehors de son site, donc son outil déclare tout complet. L'afficher aurait marqué chaque date comme complète, soit l'inverse exact du service demandé. C'est le genre de donnée qu'on croit avoir gratuitement et qui ment.

**Décision de Yoan** : pour ce qui manque et dont on a besoin, aller le chercher autrement, par un script chargé seulement quand c'est nécessaire ou par une IA, en surveillant le coût et la véracité. Le mécanisme reste à faire, il est noté dans `docs/08`.

Ce que le circuit ne peut de toute façon pas dire : ce que JB loue. « Roulage auto » est l'offre du circuit ; box, circuit entier ou greffe est ce que JB négocie. La colonne `mode` existe déjà et se remplit à la main.

### D-143 bis, Le prix n'existe nulle part sur le site du circuit

Après le constat sur les pages d'événement, j'ai ouvert le reste du site : `trackday-circuit`, `les-activites-autos`, `les-coffrets-sprint-racing`. **Aucun montant nulle part.**

**Contrôle de l'instrument** avant de conclure, règle 5 de `CLAUDE.md` : la même expression, passée sur « Tarif roulage 245 € la journée, coaching 80€, pass 45 euros », rend bien les trois montants. Le zéro est donc un vrai zéro.

Conséquence à dire clairement : aucun script ne trouvera ce prix, puisqu'il n'est pas publié. Et une IA ne le trouverait pas davantage, elle l'inventerait. C'est exactement la faute du 8 août avec le numéro de téléphone, en pire, parce qu'un prix inventé se retrouverait dans un devis. Le prix vient de JB, qui le négocie de toute façon.

### D-143 ter, Les horaires, eux, sont là et ne coûtent rien

Ils étaient dans le JSON déjà lu, je ne les prenais pas. Ils disent ce que le titre ne dit pas : le 10 août est une journée de 8 h 30 à 18 h, le 11 août une demi-journée de 14 h à 18 h. JB ne se déplace pas pour les mêmes raisons.

Stockés en `timestamptz` et rendus en heure de Gemenos. Une journée de sept heures ou plus ressort en gras dans la liste.

**Contrôles négatifs**, deux, concluants : rendre l'heure en UTC donne « 06:30 à 16:00 » et le parcours le nomme ; faire ressortir toutes les lignes fait échouer sur la demi-journée.

### D-144, L'horizon est un réglage de JB, et l'élargir ne coûte rien

Mot de Yoan : « mon père n'a pas vraiment besoin d'une vue sur l'année entière. En général 3 mois c'est suffisant mais je veux qu'il ait la liberté de choisir. »

Trois mois par défaut, réglable de 1 à 24 dans l'en-tête de l'onglet. Le réglage vit en base et non dans le navigateur : JB le pose une fois, et le passage quotidien le respecte.

**La mémoire est séparée de l'affichage.** Une page lue garde sa date dans `veille_pages` pour toujours. Les candidats ne sont que la part qui tombe dans l'horizon. Élargir de 3 à 12 mois ne relit donc **aucune page**, et rétrécir ne perd rien.

Vérifié : 3 mois donne 88 dates jusqu'au 10 novembre, 12 mois en donne 112 jusqu'au 17 décembre, et le retour à 3 mois retrouve exactement les 88, sans une seule requête vers le circuit.

### D-145, Le passé s'efface, sauf ce que JB a fait

Mot de Yoan : « tous les événements passés on s'en fout, on peut les supprimer. On peut mettre en archive ceux qui ont été effectués, pour les statistiques. »

Une date repérée puis jamais retenue ne vaut rien une fois passée : effacée. Un événement que JB a réellement organisé garde sa ligne et ses inscriptions, avec un `archive_le` qui le sort de la vue courante.

Premier ménage : 1 candidat passé effacé, 24 rangés hors horizon, 7 événements archivés.

### D-146, La vignette est réduite, l'événement garde la qualité

Mot de Yoan : « dans le dashboard version réduite light, et si on crée l'event là on fait de la qualité. »

Wix sait renvoyer une image à la taille demandée. **Mesuré : 5 230 octets au lieu de 43 823**, soit huit fois moins. L'onglet demande 160 pixels de large, la base garde l'adresse d'origine, et c'est elle qui part dans l'événement quand JB retient une date.

### D-147, Un défaut trouvé en éprouvant l'horizon

Le circuit publie parfois deux pages du même nom le même jour, deux « Roulage auto ». La matérialisation les insérait toutes les deux dans un seul ordre, et Postgres refuse de traiter deux fois la même ligne dans un `on conflict`.

Trouvé en jouant le changement d'horizon, pas en relisant le code. Corrigé en dédoublonnant avant d'insérer, la page la plus récemment modifiée l'emportant.

### D-148, Une zone de réglages dans la coquille

Comme les actions et le pied de tableau la veille : `def.entete` reçoit sa zone et la remplit. Un onglet qui ne déclare rien n'a pas de zone de réglages.

**Contrôles négatifs**, deux, concluants : une vignette pleine taille est nommée, un réglage qui envoie toujours 3 mois est nommé.

---

## 9 août 2026, la veille voit toute la saison, avec les photos

### D-137, L'agenda ne montrait que trois semaines

Demande de Yoan : « je veux qu'absolument tous les events soient disponibles sur le dashboard ».

La page d'agenda du Circuit du Var affiche 18 dates, la plus lointaine au 30 août. Ce n'est pas un choix de notre côté, c'est ce que le site publie. Vérifié : `?page=2` rend la même page, et les points d'entrée d'API de Wix répondent 404.

**Le sitemap des pages d'événement les porte toutes** : 1960 entrées, chacune avec son adresse, son titre, sa photo et sa date de dernière modification. Il manque la seule chose qui compte, la date de l'événement, qui vit dans la page elle-même.

D'où une file. Le sitemap remplit `veille_pages`, et chaque passage lit un nombre borné de pages jamais lues, les plus récemment modifiées d'abord.

### D-138, Quinze mois de recul, pour ne pas tirer 1,7 Go sur un petit circuit

Une page d'événement pèse près d'un mégaoctet. Lire les 1960 représenterait 1,7 Go tirés du site d'un petit circuit, pour retrouver en majorité des dates de 2020 à 2024.

Une page d'événement à venir a forcément été modifiée récemment. La file ne lit donc que celles dont le `lastmod` a moins de quinze mois : **351 pages au lieu de 1940**. Les anciennes restent en base, non lues, si la règle se révèle trop serrée.

**Résultat mesuré** : l'horizon est passé du 30 août au 17 décembre, et de 18 dates à plus de cent.

### D-139, Le rattrapage est une tâche qui se retire toute seule

Le premier remplissage demande de lire 351 pages, ce qu'aucune requête ne peut faire dans le temps qui lui est accordé. Une tâche `pg_cron` s'en charge à la minute, par paquets de 40, et **s'efface de la liste des tâches** dès que la file utile est vide.

Le passage quotidien, lui, lit 60 pages : de quoi absorber ce qu'un circuit publie en une journée.

### D-140, La photo suit le candidat jusqu'à l'événement

Demande de Yoan : « j'aimerais aussi que la photo de l'événement soit importée. »

Elle est dans le JSON de la page, sous `mainImage`, et dans le sitemap sous `image:loc`. Elle est reprise à l'extraction, affichée en vignette dans l'onglet, et recopiée dans l'événement quand JB retient une date, avec le lien vers la page du circuit.

**L'adresse pointe chez le circuit, l'image n'est pas recopiée chez nous.** Si le circuit change son image, la nôtre change ; s'il efface l'événement, elle disparaît. Cette photo sert à reconnaître une date dans une liste, pas à habiller le site : le jour où une date est publiée, JB pose sa propre photo.

### D-141, Les adresses lues sont affichées, et complètes

Demande de Yoan : « peut-être intéressant de mettre le lien des sites qu'on scanne quelque part discrètement sur la page, pour qu'on puisse double check. »

Deux endroits, deux usages.

Sur chaque ligne, le nom de la source est un lien vers la page de **cette date précise**, pas vers l'agenda entier. C'est ce qui permet de vérifier une date sans la chercher.

En pied de tableau, en petit, la liste des adresses lues : l'agenda, le sitemap, la date de dernière lecture, et ce que la source a répondu. Discret ne veut pas dire incomplet : un compte rendu qui cacherait une source muette serait pire que pas de compte rendu.

### D-142, Un pied de tableau facultatif dans la coquille

Comme pour les actions la veille au soir, plutôt que de coder un cas particulier : `def.pied` reçoit sa zone et la remplit. Un onglet qui ne déclare rien n'a pas de pied.

**Contrôles négatifs**, trois, tous concluants : une vignette fixe au lieu de la photo de la date est nommée, un lien vers l'agenda au lieu de la date est nommé, un pied qui cache le sitemap est nommé.

---

## 9 août 2026, la veille des dates de circuit

### D-131, C'est la base qui va lire les sites, pas le poste ni le navigateur

Demande de Yoan : « j'aimerais que dans le dashboard on arrive à récupérer automatiquement tous les events. Je veux que cette partie fonctionne. On attaque le dur. »

Deux impossibilités, vérifiées avant de construire.

Le poste de travail ne joint rien : le proxy de sortie répond 403 au CONNECT pour `trackdays.fr`, `circuitduvar.com`, `circuitpaulricard.com` et même `supabase.co`. Et le navigateur de JB ne pourrait pas davantage : un site tiers n'envoie pas d'en-tête CORS, la lecture serait bloquée quoi qu'on écrive.

La base, elle, a le réseau. L'extension `http` lui permet d'aller lire les pages. Ce n'est pas un contournement du blocage local, c'est le seul endroit où ça pouvait tourner.

### D-132, Deux tables, et la veille ne crée jamais un événement du site

`veille_sources` dit quoi lire et comment. `veille_candidats` reçoit ce qui a été trouvé, avec trois états : à trier, retenu, écarté.

**La veille dépose, JB tranche.** Sur les 18 dates du Circuit du Var, 2 sont des roulages autos, 2 des roulages motos, 13 des stages de l'école du circuit et 1 un événement privé. Aucune règle écrite d'avance ne dira lesquelles intéressent JB : ça dépend de ses accords, de ses clients et de son agenda.

Retenir crée un événement **invisible, au statut Potential**, sans prix ni mode ni résumé. JB le complète dans l'onglet Track-days, puis le rend visible. Une date fausse ne peut pas atteindre le site toute seule.

### D-133, Le dédoublonnage est ce qui rend la veille utilisable

Un index unique sur source, date et titre. Un second passage met à jour `revu_le` et rien d'autre.

Sans lui, la table doublerait chaque jour et JB retrancherait tous les matins ce qu'il a écarté la veille, ce qui aurait suffi à lui faire abandonner l'outil en une semaine.

**Vérifié** : premier passage 18 trouvées, 18 nouvelles. Second passage 18 trouvées, 0 nouvelle, et les décisions déjà prises intactes.

### D-134, La garde ajoutée pour la sécurité aurait cassé le passage quotidien

`veille_passer` est `security definer`, donc exposée en RPC elle laisserait n'importe quel compte connecté déclencher une lecture des sites. J'ai ajouté un contrôle `est_admin()`.

**Ce contrôle rendait le cron inopérant** : le passage quotidien tourne sous le rôle `postgres`, pour qui `est_admin()` est faux. La veille aurait échoué toutes les nuits, en silence, et personne ne l'aurait vu avant des semaines.

Trouvé en interrogeant la base plutôt qu'en supposant. D'où deux fonctions : `veille_passer_interne` fait le travail et n'est exposée à personne, c'est elle que le cron appelle ; `veille_passer` vérifie qui appelle puis délègue.

### D-135, Les actions d'une ligne se déclarent, elles ne s'écrivent plus en dur

La coquille de gestion posait « Modifier » et « Supprimer » sur chaque ligne de chaque onglet. Ça tenait tant que tous les onglets géraient une table de la même façon. La Veille trie plutôt qu'elle ne modifie : ses verbes sont « Retenir », « Écarter », « Remettre à trier », et ils dépendent de l'état de la ligne.

Plutôt que de coder un cas particulier, la déclaration s'étend : `actions`, avec un `quand` qui décide si le bouton apparaît, plus `boutonsTete` et `boutonNouveau: false`. Un onglet qui ne déclare rien garde les verbes d'avant.

Le mécanisme reste le même qu'avant : un attribut `data-` et un seul écouteur délégué. Aucun identifiant n'est écrit dans un `onclick`, ce qui avait tué les boutons du dashboard le 8 août.

**Ce changement a cassé un parcours existant**, celui qui modifie une question de FAQ, parce qu'il cherchait `[data-modifier]`. Le parcours l'a dit, et c'est exactement son travail : un contrat qui change doit se voir.

### D-136, Ce que les parcours protègent

Deux, et leurs contrôles négatifs.

Le premier vérifie que chaque ligne porte les verbes de son état : une ligne à trier peut être retenue ou écartée, une ligne retenue ne peut plus l'être une seconde fois, une ligne écartée peut revenir. Il vérifie aussi qu'aucun `onclick` ne porte d'identifiant, que le bouton « Nouveau » ne traîne pas sur un onglet où rien ne se crée à la main, et que le compteur annonce le travail restant plutôt que le nombre de lignes.

Le second vérifie que « Retenir » appelle bien la base et n'écrit pas dans `events` depuis la page.

**Contrôles négatifs**, deux, concluants : retirer le `quand` fait apparaître tous les verbes sur toutes les lignes et le parcours le nomme ; faire écrire la page directement dans `events` est également nommé.

**Ce qui n'est pas couvert.** Les parcours servent une base simulée. La chaîne réelle a été éprouvée directement dans Supabase, mesure par mesure, et c'est là que sont les preuves listées en `docs/05` section 13.1.

---

## 9 août 2026, publier coûte, trois fois par 24 heures

### D-127, La règle, et ce qu'elle remplace

Mot de Yoan : « ça coûte cher. Alors tu as le droit, mais maximum 3 fois par tranche de 24 h pour ne pas dépasser les 300. M'afficher un compteur mensuel pourrait être cool. »

Chaque push déclenche une construction Netlify, qui lance `build-cache.js` puis publie. Le plafond gratuit se compte en minutes de construction par mois. Trois publications par jour y tiennent.

**Ce que la mesure a montré.** Le reflog de la branche distante donne le chiffre réel : **seize publications en vingt-deux heures** le 9 août, et **soixante-dix sur le mois**. `CLAUDE.md` disait pourtant « jamais de push, jamais de déploiement » depuis le 1er août.

La leçon n'est pas que la règle était mauvaise, c'est qu'une règle écrite dans un document ne s'applique pas toute seule. Elle est remplacée par un plafond tenable et par une porte qui le fait respecter.

### D-128, Une porte, pas une consigne

`outil-dev/hooks/pre-push` refuse la quatrième publication dans les 24 heures, nomme la règle, et dit à quelle heure la suivante sera possible. Il s'installe par une ligne, une seule fois par machine :

```
git config core.hooksPath outil-dev/hooks
```

Pour passer outre quand Yoan le demande : `git push --no-verify`. La sortie du crochet le rappelle, parce qu'une porte sans serrure de secours finit par être arrachée.

**Prouvé dans les deux sens.** Le quota étant plein, un `git push` réel a été refusé, code de sortie 1, rien n'est parti. Dans un dépôt neuf sans aucune publication, la même commande répond « 1 / 3 » et sort en 0.

### D-129, Le compteur se mesure, il ne se déclare pas

`outil-dev/deploiements.js` lit le **reflog des branches distantes**, c'est-à-dire ce qui est réellement parti. Un registre tenu à la main dérive ; celui-là ne peut pas.

Le reflog meurt avec le conteneur, qui est jetable. Les publications vues sont donc recopiées dans `deploiements.json`, versionné, et les deux sources sont fusionnées puis dédoublonnées à la seconde. Compter deux fois la même publication donnerait un compteur alarmiste, ce qui est aussi faux qu'un compteur rassurant.

Affichage sous l'audit, à chaque ouverture de session :

```
  PUBLICATIONS   16 / 3 dans les 24 h   70 en août 2026   QUOTA PLEIN
```

L'audit garde sa sortie et sa logique intactes : le hook enchaîne deux commandes plutôt que de charger le premier outil d'une préoccupation qui n'est pas la sienne.

### D-130, Ce que j'avais compris de travers

J'ai d'abord lu « Notify » comme les notifications vers le téléphone de Yoan, et j'ai écrit un compteur de notifications, `outil-dev/notify.js`, avec son registre. Il partait d'un contresens complet : le sujet était l'hébergement et le coût des constructions.

Les deux fichiers sont supprimés vingt minutes après leur création. C'est exactement le travers que la règle 14 de `CLAUDE.md` vise, et la cause ici est identifiable : j'ai construit avant d'avoir vérifié de quoi on parlait. Le dépôt ne contenait pas une ligne de code de notification, ce qui aurait dû suffire à me faire poser la question.

Noté dans `docs/07` section 2.11.

---

## 9 août 2026, la fiche d'inscription devient un composant

### D-123, Une seconde version de sept fonctions dormait dans `track-render.js`

Le fichier définissait `openModal`, `closeModal`, `closeModalOutside`, `confirmInscription`, `filterCards`, `selectVeh`, `toggleCoaching` et `toggleCheck` **deux fois**. La première série dans l'IIFE du haut, la seconde en bas du fichier, hors de toute portée.

Le fichier est chargé en module. Les déclarations du bas ne deviennent donc pas des globales : c'est la série du haut qui sert, et le site fonctionnait. La série du bas était morte, et fausse : elle cherchait `insc-nom` et `insc-email`, deux champs absents de la page, et envoyait un `mailto` au lieu d'écrire dans Supabase.

Même famille que `admin.js` le 8 août, `docs/07` section 2.10. Un fichier qui compile ne dit pas quel code s'exécute.

### D-124, La touche Échap laissait un écran noir et vide

La dernière ligne du fichier écoutait Échap et appelait `closeModal`. Elle était **sous** la seconde série, donc elle appelait la version morte, qui ne fermait que la boîte et laissait le voile en place.

Résultat pour un visiteur : ouvrir la fiche d'inscription, appuyer sur Échap, se retrouver devant un écran sombre et vide, sans rien à cliquer, avec le défilement de la page rétabli derrière.

**Prouvé** par un parcours écrit avant la correction, qui a nommé le défaut : « Échap laisse le voile affiché : display flex, opacity 1 ». L'écoute vit maintenant à côté de la fonction qu'elle appelle.

### D-125, La fiche écrit son propre balisage

Troisième composant de la même famille, après la FAQ et les avis, et le seul qui débloque une page.

140 lignes de balisage vivaient dans `evenements.html`, les gestionnaires dans `track-render.js` mêlés au calendrier. La page d'une date ne pouvait pas ouvrir la fiche : son bouton « Réserver JB » renvoyait vers la liste, et le visiteur qui venait de lire SA date repartait au début.

| Fichier | Ce qu'il tient |
|---|---|
| `assets/js/inscription.js` | le balisage et les gestionnaires |
| `assets/css/inscription.css` | la forme, sortie de `track.css` |

Une page charge les deux et appelle `openModal(titre, prix, circuit, id)`. `evenements.html` perd 140 lignes, `track.css` en perd 187, `track-render.js` 155. Ce dernier ne s'occupe plus que de la grille et de ses filtres.

**Le balisage est posé en fin de `<body>`, à la première ouverture.** Deux conséquences assumées. Il sort de `.sessions-root`, qui portait les couleurs `--sr-*` : la fiche les déclare donc elle-même, condition pour qu'elle s'ouvre sur une page sans calendrier. Et le visiteur qui n'ouvre jamais la fiche ne paie pas sa construction.

Les noms globaux sont gardés tels quels. Les renommer aurait cassé le balisage construit, `evenement.js` et trois parcours, sans rien apporter.

### D-126, Ce que les parcours protègent

Deux nouveaux. « Échap ferme vraiment la fiche », écrit avant la correction pour prouver le défaut. Et « la fiche d'inscription s'ouvre vraiment » sur la page d'une date, qui est le point d'arrivée du chantier.

Le second vérifie quatre choses d'un coup : la fiche se pose, elle est habillée (la variable `--sr-Y` n'existe que dans `inscription.css`), sa boîte a bien un fond, et elle affiche le prix de **cette** date et non les 195 € par défaut.

**Contrôles négatifs**, trois, tous concluants : retirer `inscription.css` est nommé tel quel, retirer `inscription.js` donne « la fiche ne s'est pas posée », figer le prix donne « la fiche affiche le prix par défaut ».

---

## 9 août 2026, TripAdvisor devient un composant

### D-118, Le bloc d'avis suit exactement le régime de la FAQ

Mot de Yoan : « header, menu, body, trip advisor, faq, footer. Hormis le texte du header rien n'a besoin d'être codé. Le fonctionnement est le même partout donc un seul code suffit, mais le contenu varie et s'adapte en fonction de la page. Parfois la couleur de fond varie pour bien se marier avec la page. »

Les avis vivaient en dur dans deux pages, `academie.html` et `coaching.html`. Les mêmes trois avis, déjà divergents : l'ordre n'était pas le même d'une page à l'autre. C'est la duplication au premier stade, avant qu'elle ne devienne du contenu différent.

Quatre pièces, une par nature de problème :

| Pièce | Ce qu'elle tient |
|---|---|
| `assets/css/avis.css` | la forme, sortie de `theme.css` |
| `assets/js/avis.js` | le tri par page et le rendu |
| table `avis` | le contenu |
| `assets/js/gestion-avis.js` | l'onglet où JB le modifie |

Sept variables portent tout ce qui varie. Le fond sombre est le cas courant, une page claire pose `data-avis-fond="clair"`. Une seule exception à la règle des couleurs : le jaune du site est illisible sur blanc, le lien TripAdvisor prend donc l'encre du titre en variante claire.

### D-119, Un avis sans tag s'affiche partout, une question sans tag nulle part

C'est la seule divergence entre les deux composants, et elle est voulue.

Une question de FAQ porte toujours sur quelque chose : sans page, elle n'a pas de raison d'être. Un avis parle de JB neuf fois sur dix : le ranger sous une page le cacherait des huit autres. Les trois avis existants n'ont donc aucun tag, et JB n'a rien à cocher pour qu'ils s'affichent.

Cocher une page réserve l'avis à celle-là. C'est la seule chose que l'onglet demande de comprendre.

### D-120, Le HTML garde ses avis, pour une raison de plus que la FAQ

`theme.css` portait déjà l'argument, et il reste vrai : « un avis rendu en JavaScript disparaîtrait de ce que lit un moteur de recherche, et c'est justement la preuve sociale qu'on veut faire lire. »

Le filet est donc double. Si Supabase ne répond pas, le visiteur lit les avis d'avant. Et un robot qui n'exécute pas de JavaScript lit toujours les trois avis dans le HTML. La base ne fait que rafraîchir ce qui est déjà là.

### D-121, Ce que les parcours protègent

Deux, plus un contrôle glissé dans le second.

Le premier tient la règle inverse de la FAQ : deux avis sans tag doivent sortir, un avis tagué `evenements` ne doit pas apparaître sur Coaching, une note de 4 doit rendre quatre étoiles, et un avis sans contexte ne doit pas laisser un séparateur orphelin derrière le nom.

Le second coupe la base et vérifie que le filet HTML tient. Il mesure en plus la variable `--avis-fond` : elle n'existe que dans `avis.css`, donc une page qui aurait oublié la balise `<link>` se ferait nommer au lieu de s'afficher nue.

**Contrôles négatifs**, quatre, tous concluants : filtrer comme la FAQ fait disparaître les avis généraux, retirer la garde sur le contexte laisse le séparateur, vider le bloc HTML fait tomber le filet, retirer le `<link>` est nommé tel quel.

### D-122, Le bloc arrive sur la page Événements

Yoan a décrit la structure de cette page : « header, menu, body, trip advisor, faq, footer ». Le bloc y est donc ajouté, entre le corps et la FAQ, avec le tag `evenements`.

La page d'une date, `evenement.html`, ne le reçoit pas. Yoan n'a pas décrit sa structure, et une section ne se crée pas sans son accord.

---

## 9 août 2026, le vocabulaire des tags de FAQ

### D-117, Un tag par page qui porte une FAQ, et rien de plus

Mot de Yoan : « on crée le tag sur la page où on insère la FAQ. Je ne pense pas nécessaire de le faire pour les sous-pages. Par exemple un tag académie oui mais un tag karting non, pour une raison simple : ça va être les mêmes questions donc inutile. Et dans le dashboard mon père peut décider quel tag il met pour chaque question, c'est lui qui gère le contenu. »

Le vocabulaire posé la veille comptait dix valeurs. Il en compte trois :

| Tag | Pages qui l'affichent |
|---|---|
| `academie` | `academie.html`, `academie/karting-enfant.html`, `academie/karting-adulte.html`, `academie/competition.html` |
| `coaching` | `coaching.html` |
| `evenements` | `evenements.html` |

Quatre valeurs sont supprimées parce qu'aucune page ne porte de bloc FAQ : `index`, `evenement`, `paddock`, `palmares`. Aucune ligne ne les employait. Trois valeurs sont fondues dans `academie` : `karting-enfant`, `karting-adulte`, `competition`.

**Aucune question n'est perdue.** Les 16 questions des trois sous-pages passent sous le tag du parent et sont renumérotées derrière les 5 de l'Académie, dans leur ordre d'origine : Académie 10 à 50, karting enfant 60 à 120, karting adulte 130 à 160, compétition 170 à 210. Le groupe `academie` compte donc 21 questions, `coaching` 5, `evenements` 4, pour 29 lignes en base, une question étant partagée entre Coaching et Événements.

**Conséquence à connaître** : les quatre pages de l'Académie affichent maintenant la même liste de 21 questions, celle de la compétition comprise sur la page du karting enfant. C'est exactement ce que la règle produit. C'est à JB de trancher dans le dashboard, question par question, puisque c'est lui qui gère le contenu.

**La contrainte suit le code.** `faq_tags_connus` n'accepte plus que les trois valeurs, et `PAGES` dans `assets/js/gestion-faq.js` porte la même liste. Les deux doivent se compléter ensemble le jour où une page reçoit une FAQ, sans quoi JB verrait un enregistrement refusé sans explication.

**Contrôle négatif** : à l'insertion, `karting-enfant`, `competition` et `palmares` sont refusés, `academie`, `coaching` et `evenements` acceptés. L'instrument voit donc les deux sens.

Un parcours garde la décision : `FAQ, une sous-page de l'Académie reçoit les questions du parent`. Rendre son tag à `academie/karting-enfant.html` le fait échouer en nommant le tag fautif.

---

## 9 août 2026, le CSS de la FAQ, et la fenêtre de gestion

### D-113, Une seule feuille pour la FAQ, deux jeux de couleurs

Mot de Yoan : « globalement c'est toujours le même. Y a un seul truc qui peut changer, c'est les couleurs de fond et de texte. »

Trois implémentations quasi identiques cohabitaient : `.jbe-faq` dans `theme.css`, `.faq-section` dans `competition.css`, et la même dans `karting.css`. Elles divergeaient en silence, et `competition.css` portait un commentaire expliquant comment il luttait contre les bordures de `theme.css`. C'est le symptôme classique de la duplication : on n'ajoute plus des règles, on écrit des contre-règles.

`assets/css/faq.css` les remplace. **Sept variables portent tout ce qui varie.** Une page claire ne déclare rien, une page sombre pose un attribut :

```html
<section class="jbe-faq" data-faq="competition" data-faq-fond="sombre">
```

Le balisage est unifié sur les six pages, chacune gardant son kicker et son titre. `academie.css` posait en plus son propre fond et sa propre largeur, ce qui rendait la page différente des cinq autres sans raison.

**Vérifié** sur trois pages : la claire rend blanc sur texte sombre, la sombre rend `#0b1120` sur texte blanc, l'accordéon ouvre partout.

### D-114, Une fenêtre à onglets, et la coquille ne connaît aucun onglet

Demande de Yoan : « cette page sera un peu comme un logiciel au bout du compte. À la limite tu peux faire juste une fenêtre avec plein d'onglets. Pour l'instant on crée un onglet pour chaque truc qu'on manage, pour chaque fonction. Plus tard on aura uniquement à bouger les onglets comme on veut. »

`admin/gestion.html`, séparée du dashboard qui reste un chantier.

**La règle qui rend ça tenable** : la coquille sait ouvrir, fermer, retenir l'onglet courant, et rien de plus. Un onglet s'enregistre lui-même en déclarant une table, des colonnes et des champs :

```js
JBE.onglet({ cle:'faq', titre:'FAQ', table:'faq', colonnes:[…], champs:[…] })
```

Ajouter une fonction se fait donc **en ajoutant un fichier**, sans toucher à la coquille. Les déplacer se fait en changeant l'ordre des balises `<script>`, exactement ce que Yoan demandait.

Deux onglets pour l'instant : Track-days et FAQ.

### D-115, Le formulaire se déclare, il ne s'écrit pas

Chaque onglet gère une table : lister, créer, modifier, supprimer. Écrire ce code une fois par onglet donnerait quatre versions du même qui divergeraient, ce que ce projet vient de payer trois fois avec la FAQ.

La coquille fabrique donc le tableau et le formulaire à partir de la déclaration. Ajouter une colonne à `events` revient à ajouter une ligne dans `gestion-evenements.js`, sans écrire une balise ni un gestionnaire de clic.

**Deux choses héritées des fautes précédentes.** Aucun identifiant ne s'écrit dans un attribut `onclick`, c'est ce qui avait tué les boutons du dashboard le 8 août. Et les tags s'affichent avec leur nom lisible : `karting-enfant` est une clé technique que JB ne devrait jamais avoir à déchiffrer.

### D-116, Ce que les parcours protègent, sans jamais écrire en base

Deux parcours sur `admin/gestion.html`. Les lectures rendent un jeu fixe, les écritures sont capturées au lieu de partir. La page écrit pourtant dans la base de production : le parcours reste donc jouable partout, y compris chez Yoan.

Le second vérifie la chaîne entière : ouvrir l'onglet FAQ, ouvrir une question, cocher une page de plus, enregistrer, et contrôler le corps envoyé. **Contrôles négatifs** : perdre les tags déjà cochés, et laisser la fenêtre ouverte après enregistrement. Les deux font échouer le parcours en nommant le défaut.

---

## 9 août 2026, la FAQ devient une table à tags

### D-109, Une question s'écrit une fois et porte les tags des pages où elle sert

Demande de Yoan : « un système de tableau avec des tags attachés à chaque question. Le tableau entier est affiché dans le dashboard, c'est là qu'on met à jour, qu'on modifie ou qu'on crée une question. Et ensuite les pages affichent la FAQ avec le tag de la page. »

C'est le principe commun/spécifique appliqué au texte, et il paye tout de suite : **« Puis-je venir avec ma propre voiture ? » était déjà recopiée sur Coaching et sur Événements.** Les deux copies pouvaient diverger sans que rien ne le signale. Elle est maintenant une seule ligne portant deux tags.

Table `faq` : `question`, `reponse`, `tags` (tableau), `ordre`, `visible`. Index GIN sur les tags, sans quoi chaque page relirait la table entière.

**Contrainte papa proof** : un tag hors de la liste connue est refusé. Un tag mal tapé ferait disparaître la question de toutes les pages sans que rien ne le dise.

**Les 29 questions des six pages sont en base**, extraites de leur HTML sans perte.

### D-110, Le contrat est l'attribut, pas la classe

Le site portait deux noms de conteneur de FAQ, `jbe-faq` et `faq-section`, et un troisième serait arrivé le jour où quelqu'un aurait recopié une page. Le composant se branche donc sur `[data-faq]`.

```html
<div class="jbe-faq" data-faq="coaching">
```

Le fond, les titres et la couleur restent à la page : c'est ce qui varie, et le script n'a rien à en dire. C'est exactement la frontière que Yoan demandait de tracer.

**L'accordéon est posé sur le conteneur**, pas sur chaque question. Les questions arrivent après la base, et un écouteur par question ne verrait jamais celles-là.

### D-111, Le HTML des pages reste, et sert de filet

Les questions écrites en dur ne sont pas supprimées. Si Supabase ne répond pas, le visiteur lit la FAQ d'avant plutôt qu'un trou. Le script ne remplace la liste que lorsqu'il a vraiment reçu quelque chose.

Le jour où JB modifiera une question, le HTML deviendra périmé sans rien casser : la base gagne quand elle répond.

### D-112, Un banc d'essai qui filtrait à la place du code ne prouvait rien

Le premier contrôle négatif n'a rien vu. J'ai retiré le filtre par tag de `faq.js`, et le parcours est resté vert.

La cause : mon banc filtrait déjà les questions selon la requête, donc il testait son propre filtre. Il rend désormais **tout**, sans filtrer, et c'est bien la page qui doit trier. Le contrôle négatif échoue alors correctement, en nommant la question intruse.

C'est une variante de la règle du contrôle négatif de `docs/07` : un instrument qui fait le travail à la place du code ne mesure que lui-même.

**Reste à faire** : la section FAQ du dashboard, où JB créera les questions et cochera les pages. Elle attend, comme le reste du dashboard.

---

## 9 août 2026, track.html devient la page Événements

### D-104, Le nom ne voulait plus rien dire

Question de Yoan : « c'est quoi au final track.html ? Ça devrait ne plus exister non ? »

Il avait raison. La page était un hybride de six blocs, dont un seul relevait de la nouvelle architecture.

| Bloc | Sort |
|---|---|
| Hero « Track-Days & Stages » | texte réécrit |
| Section « Track-days voiture personnelle » | retiré |
| Section « Nos voitures » | retiré, sujet séparé |
| Les cartes d'événements | **conservé, c'est la section track-days** |
| La fiche d'inscription | conservée en attendant d'en faire un composant |
| FAQ | conservée, contenu à filtrer plus tard |

227 lignes retirées. `track.html` devient `evenements.html`.

### D-105, Une seule famille d'adresses

**Décision de Yoan** entre trois propositions : `/evenements` pour la liste, `/evenements/<slug>` pour une date.

La liste est le parent de chaque date, ce qu'un moteur de recherche comprend. Et `/evenements/colonies` reste possible le jour venu.

`_redirects` sert les trois cas, dans cet ordre parce qu'il compte : `/evenements` exact, puis le joker. `track.html` redirige en 301, le référencement acquis n'est pas perdu.

**Un seul contenu du live-editor était en jeu**, la vidéo du hero sous la clé `track__img-1`. `PAGE_ALIASES` la reprend, dans `live-editor.js` **et** dans `build-cache.js`.

**La règle `renommages` a fait son travail** : elle a signalé que j'avais mis à jour une table et pas sa jumelle. C'est exactement le défaut qu'elle a été écrite pour attraper.

### D-106, Le serveur local ne reflétait pas la production

`/evenements/<slug>` répondait 404 en local alors que la règle était juste. Deux défauts dans `dev-server.js`, et j'ai bien failli accuser la règle.

1. Le joker n'était lu que pour les règles forcées par un point d'exclamation. Une règle en `/*` ordinaire ne s'appliquait jamais.
2. Un code 200 est une **réécriture** : Netlify sert le fichier cible sans changer l'adresse. Le serveur renvoyait un `Location`, ce qui transforme la réécriture en redirection et ferait disparaître l'URL de l'événement de la barre.

Les deux sont corrigés. Un outil qui ne reflète pas la production fait tester autre chose que le site.

### D-107, Le menu perd trois entrées mortes

`Stages voiture`, `Track-Days` et `Nos voitures` visaient des sections retirées. L'entrée devient un simple lien vers **Événements**, et portera une entrée par section d'événements à mesure qu'elles arrivent.

### D-108, Le référencement des pages d'événement, constat et remède

**Prouvé** : un robot reçoit aujourd'hui le même titre pour toutes les dates, et `<h1>Chargement</h1>`. Tout le contenu arrive par JavaScript, après.

```
<title>Journée circuit · JB EMERIC</title>
<h1>Chargement</h1>
```

Demande de Yoan : « des gens vont faire des recherches pour la date en question, ce serait bien qu'ils tombent sur la page de mon père ».

**Remède, à faire au chantier suivant** : `build-cache.js` tourne déjà à chaque publication et parle déjà à Supabase. Il écrira un vrai fichier par événement, avec le bon titre, la bonne description, le texte dans le HTML, un bloc `schema.org/Event`, et régénérera `sitemap.xml`. Le JavaScript continuera de rafraîchir derrière.

`sitemap.xml` est nettoyé en attendant : il pointe sur `/evenements` et ne réclame plus la page voitures archivée.

---

## 9 août 2026, LA page d'événement

Architecture posée par Yoan. Trois idées, dans son ordre.

### D-099, Ce qui est commun s'écrit une fois, ce qui varie vit dans la base

Mot de Yoan : « le fonctionnement est le même partout donc un seul code suffit, mais le contenu varie et s'adapte en fonction de la page. Faut bien comprendre la différence technique entre ce qui est commun et ce qui est spécifique afin d'avoir un code intelligent et léger. »

C'est le principe que la page d'événement applique. Il reste à l'appliquer à la FAQ et à TripAdvisor, chantier suivant.

### D-100, Une seule page pour tous les événements

`evenement.html` est un patron, pas une page. Elle ne contient aucun texte d'événement.

L'adresse réelle est `/evenement/<slug>`, servie par une **réécriture** et non une redirection : `_redirects` rend `evenement.html` sous le code 200, donc l'URL affichée reste celle de l'événement. Chaque date a son adresse, sans qu'aucun fichier n'existe pour elle.

**Ajouter une ligne dans la base créera donc une page**, sans écrire de fichier ni redéployer. C'est ce que le dashboard pilotera.

Quatre colonnes ajoutées pour ça : `slug`, `photo`, `resume`, `description`.

- `slug` est unique et contraint à des minuscules, chiffres et tirets. **Vérifié** : un slug propre passe, un slug accentué est refusé, un slug en double est refusé. Sans l'unicité, la page servirait un événement au hasard.
- `description` est du texte libre. Les lignes vides séparent les paragraphes, et rien n'y est interprété comme du HTML : ce que JB écrit reste du texte.

### D-101, La carte ne décide plus rien

Demande de Yoan : « pour chaque track-day tu crées une card. Bien jolie. Qui importe la photo de l'événement, la date, un bref résumé, et avec un seul bouton en savoir plus. »

La carte porte donc une photo, une date, deux phrases, un bouton. Le prix, le mode et la manière de s'inscrire ont quitté la grille pour la page de l'événement.

**Conséquence technique** : le choix de l'action selon le mode, écrit le matin même dans `track-render.js`, a déménagé dans `evenement.js`. Deux endroits qui décident la même chose finissent par ne plus dire la même chose. `track-render.js` perd 60 lignes.

La carte entière est cliquable, pas seulement son bouton : viser une petite cible est le geste le plus raté d'une grille sur téléphone.

### D-102, Trois événements de travail en base

Autorisés par Yoan : « pour travailler tu peux faire des événements prototypes ».

Ils portent `source_veille = 'PROTOTYPE'`. Une seule commande les efface tous :

```sql
delete from events where source_veille = 'PROTOTYPE';
```

Les trois circuits choisis sont automobiles, pour ne pas rejouer la confusion avec Brignoles : Lédenon en box partagé, Grand Sambuc en journée organisée par JB, Le Luc en journée greffée.

### D-103, Ce qui manque encore sur la page d'événement

**La fiche d'inscription n'y est pas.** Le bouton « Réserver JB » renvoie pour l'instant vers `track.html`, où vit la fiche. C'est la même question que la FAQ : un bloc commun employé par plusieurs pages, qui doit sortir de `track.html` pour devenir un composant.

Trois parcours protègent l'ensemble, tous jouables sans écrire en base. Le jeu de données de travail est écrit une seule fois et partagé par les trois.

**Piège payé au passage** : dans un gabarit de chaîne JavaScript, le `\/` d'une expression régulière est avalé à l'écriture, et le navigateur reçoit une division. Le parcours échouait sur une faute de syntaxe qui n'existait pas dans le fichier.

---

## 9 août 2026, le moteur des événements

### D-095, Le dashboard attend que les pages soient faites

Décision de Yoan : « le dashboard est tellement complexe qu'il faut attendre d'avoir fini toutes les pages du site. C'est notre plus gros chantier, mais le commencer maintenant alors que tant de pages ne sont même pas faites, c'est une perte de temps. »

Acté. Rien ne se fait sur `admin/` tant que les pages publiques ne sont pas terminées.

### D-096, Nettoyage, quatre fichiers supprimés

Sur demande. `outil-dev/nettoyer-css.js`, dont le travail était fait une fois pour toutes, `outil-dev/prototype/evenements.html`, qui avait servi à décider, et les deux migrations déjà appliquées, dont l'effet est dans la base et l'histoire dans ce journal.

**Règle qui en découle** : `outil-dev/migrations/` ne garde que ce qui n'est pas encore appliqué.

### D-097, Les quatre colonnes de `events` sont ajoutées

`mode`, `organisateur`, `lien_organisateur`, `cout`. Toutes nullables : rien de ce qui existe ne casse, et JB remplit au fur et à mesure.

`mode` porte une contrainte : `box`, `coaching`, `greffe`, `entier`, `moniteur`. Sans elle, la colonne finirait par contenir « boxe », « Box partagé » et « BOX » pour la même chose. **Vérifié** : un mode connu est accepté, un mode inventé est refusé.

Chaque colonne porte un commentaire en base, pour que le sens ne dépende pas de ce journal.

### D-098, Le mode décide de ce que le site propose

C'est le cœur du basculement, et c'est désormais du code.

JB ne loue plus le circuit à la journée. La plupart du temps il se greffe sur l'événement d'un autre, et le pilote doit alors faire deux choses : s'inscrire chez l'organisateur pour rouler, et payer JB pour le coaching. **Le site ne peut encaisser que lorsque JB est le vendeur.**

| Mode | Ce que la carte propose |
|---|---|
| vide, ou `entier` | « S'inscrire », le site encaisse |
| `box`, `coaching`, `greffe` | un lien vers l'organisateur, puis « Réserver JB » |
| `moniteur` | rien à réserver, une phrase d'information |

**Deux garde-fous dans le code.** Sans adresse d'organisateur, aucun lien n'est fabriqué : une phrase dit quoi faire, plutôt qu'un lien mort. Et une date sans mode se comporte exactement comme avant, donc aucune des onze dates existantes ne change tant que JB n'a rien rempli.

**Un parcours protège l'ensemble**, en remplaçant la réponse de Supabase avant que la page ne charge ses scripts. Aucune écriture, jouable partout. Deux contrôles négatifs : remettre le même bouton partout, et fabriquer un lien mort sans adresse. Les deux font échouer le parcours en nommant le défaut.

`parcours.js` gagne un champ `prelude` pour ça, seul moment où l'on peut remplacer `fetch` avant que le calendrier ne lance sa requête.

---

## 9 août 2026, recadrage

### D-093, La règle sur les circuits est retirée

Reproche de Yoan, mot pour mot : « le site n'est pas fonctionnel et n'est pas en ligne, tu te prends la tête sur des détails non techniques qui servent à rien, tu pars dans tous les sens, c'est chiant. On s'en fout des événements passés. Des voitures qui n'existent plus. Quand toute la partie technique fonctionnera on pourra en 5 min mettre à jour les événements. »

Il a raison. La règle `circuits` faisait remonter sept fautes dans le périmètre pour des données qu'il dit lui-même sans importance, et qui seront corrigées en cinq minutes le jour venu. Elle ajoutait du bruit à un audit qui doit rester un instrument de décision.

Le constat reste écrit dans `docs/05` section 9. La règle est supprimée.

**Ce qui est acté, et qui vaut pour la suite** : tant que le site n'est pas en ligne et fonctionnel, la justesse des données passe après la technique. Les événements se mettent à jour en cinq minutes, et seront automatisés plus tard.

### D-094, Le bouton « nouveau sujet » du forum ne peut pas fonctionner

`paddock-modules.js` cherche `new-thread-modal`, absent de `paddock.html`. Le bouton tombe dans la branche de repli et affiche « Connectez-vous pour poster un sujet », donc il **accuse le visiteur d'un défaut qui n'est pas le sien**. Un visiteur déjà connecté verra le même message.

Même famille que le filtre du dashboard et le formulaire de contact : du code qui parle à un élément absent de la page.

Non corrigé, faute de savoir si le forum compte à ce stade.

---

## 9 août 2026, karting et automobile

### D-090, Cinq événements placent une voiture sur une piste de karting

Correction de Yoan : « Fais attention de pas confondre circuit de karting (Brignoles) avec circuit de voiture, le Luc par exemple. Pas la même chose. »

Il a raison, et le défaut ne venait pas seulement de mon prototype.

**Dans la base** : cinq événements de la table `events` placent une Caterham ou une voiture personnelle au Circuit de Brignoles. Quatre « Caterham · Voiture perso » et un « Caterham · Fin de saison ». **Deux d'entre eux sont parmi les trois seules dates que le public voit aujourd'hui**, le 16 octobre et le 12 décembre.

**Dans les fichiers**, sept occurrences relevées par la nouvelle règle :

| Fichier | Ce qu'on y lit |
|---|---|
| `paddock.html`, 4 fois | « Roulage circuit · Caterham & voiture perso, Circuit de Brignoles » écrit en dur |
| `track.html`, 3 fois | Brignoles cité parmi les circuits automobiles dans les trois descriptions pour Google |

**Ce que le site dit par ailleurs** : Brignoles figure parmi les cinq partenaires karting sur `index.html`, `academie/karting-adulte.html`, `academie/karting-enfant.html` et `coaching.html`, aux côtés de Trets, Hyères, La Penne et Cuges.

**Ce que les sources techniques disent** : `site-data.js` et la table `circuits` déclarent toutes les deux `kart + auto` pour Brignoles. Elles sont d'accord entre elles et en désaccord avec Yoan.

**Rien n'est corrigé.** Je ne sais pas où ces cinq journées ont réellement lieu. Le Luc est l'exemple donné par Yoan, pas nécessairement la réponse. Une phrase de JB débloque les cinq lignes de base et les sept occurrences de fichier d'un coup.

### D-091, Le prototype de la page Événements est corrigé

Mes deux premières cartes décrivaient une voiture personnelle au Circuit de Brignoles. Remplacées par les deux seules dates dont l'accord entre le véhicule et la piste ne fait aucun doute : le 15 novembre au Grand Sambuc avec la 206, et le 29 août à Lédenon en box partagé.

Une troisième carte, en pointillés, dit pourquoi les dates de Brignoles ne sont pas montrées. **Montrer le trou plutôt que le combler avec une supposition.**

### D-092, Une règle d'audit, resserrée après un premier essai raté

`outil-dev/audit/regles/circuits.js`.

**Premier essai** : tout mot de voiture près d'une piste de karting, et l'inverse. Vingt-cinq fautes, presque toutes fausses. Une page qui présente l'offre entière cite forcément les deux mondes : l'accueil nomme le Grand Sambuc à trois lignes du mot karting sans rien confondre.

**Ce qui a été compris** : le défaut n'est pas que les deux mots se croisent, il est qu'un **véhicule nommé** soit attaché à une piste de karting. C'est le seul cas qui envoie quelqu'un au mauvais endroit avec sa voiture.

La règle ne cherche donc plus que ça, dans une fenêtre de soixante-dix caractères. Le sens inverse est abandonné : une piste automobile citée sur une page de karting est presque toujours le palmarès ou le chemin vers la compétition.

Sept fautes, toutes vraies. **Contrôle négatif** : une confusion introduite volontairement sur `academie.html` fait monter le compte à huit, et le retrait la fait redescendre à sept.

---

## 9 août 2026, la page Événements repart de zéro

### D-086, Feuille blanche plutôt que correction

Décision de Yoan : « plutôt que de corriger la page c'est peut-être mieux de repartir d'une feuille blanche ».

La page actuelle promet encore un parc de voitures, la location de trois véhicules, Spa et Barcelone dans sa description pour Google, et « votre voiture ou celle de l'école ». Corriger ces phrases une par une reviendrait à repeindre une façade sur une maison dont on vient de changer le plan.

Proposition dessinée dans `outil-dev/prototype/evenements-page.html`, hors du site, non branchée sur la base. Six choix y sont signalés en jaune pour que Yoan puisse les défaire un par un.

### D-087, Ce que la nouvelle page raconte

**Le titre devient « Où sera JB ».** La page arrête de vendre un catalogue de journées et dit où trouver l'homme. C'est la phrase de `docs/00-vision.md`, appliquée.

**Chaque date porte son adresse**, `#date-16-octobre`. Partageable, et transformable en vraie page plus tard si le référencement le justifie. La contrainte de la fiche section 4.1 est donc respectée sans trancher entre onglets et pages filles.

**Le bouton change selon qui vend.** Sur une journée organisée par un tiers il y en a deux, parce que le pilote doit s'inscrire chez l'organisateur **et** réserver JB. C'est ce que la vision appelait la difficulté de la marge, et qui est en réalité une question de qui vend. La page l'explique au lieu de la cacher.

**Trois situations côté client**, et non cinq modes côté JB. Le pilote se moque de savoir qui loue la piste : il veut savoir dans quelle voiture il roule et qui il paie.

**Un bloc pour joindre JB dans la page.** Aucune page de l'Académie n'en a un aujourd'hui, D-083.

### D-088, La page ne promet aucun véhicule

Yoan, 9 août : « On a encore quelques voitures. De sûr et certain la 206. Mais parfois il fait des partenariats avec des gens et loue la voiture. »

La page nomme donc la 206 S16, seul véhicule certain, et dit que le reste dépend de la date. Elle ne promet ni parc, ni catalogue de location.

**Les voitures sont un sujet séparé**, mot de Yoan. Ses idées sont rangées dans `docs/99-matiere-brute.md` : louer aux équipes qui en possèdent, s'appuyer sur les clients qui en ont une au garage, reconstruire un parc avec des investisseurs rémunérés. Aucune n'est engagée, aucune ne se code. Une page « nos voitures » viendra plus tard.

### D-089, Deux endroits où j'ai refusé d'inventer

**La politique en cas de pluie.** La FAQ pose la question et répond qu'elle est à écrire avec JB. Inventer une règle d'annulation sur un site qui prend de l'argent serait la pire chose à faire.

**La limite de dix pilotes par journée.** Elle vient de la colonne `nb_places` de la base, pas de la bouche de JB. Signalée comme à confirmer.

---

## 8 août 2026, les chemins de conversion

### D-082, Le formulaire de contact perdait tous les messages

Il n'avait ni `action`, ni gestionnaire, ni le moindre script pour l'écouter. Un `<form>` sans `action` se renvoie sur sa propre URL en GET. Vérifié dans un navigateur :

```
contact.html?prenom=Jean&nom=Dupont&email=jean%40exemple.fr&message=Bonjour%2C+je...
```

La page se rechargeait, le formulaire revenait vide, **aucune requête ne partait nulle part**, et rien n'indiquait au visiteur que son message venait de disparaître. Au passage, le message finissait dans l'historique du navigateur et dans les journaux du serveur.

Un `<div id="contact-alert">` attendait déjà dans le balisage : quelqu'un avait prévu un gestionnaire qui n'a jamais été écrit.

**Pourquoi c'est traité alors que la page est hors périmètre.** C'est le seul moyen de contact proposé par le pied de page des neuf pages qui comptent, et le seul que possèdent les pages de l'Académie. Il casse donc le périmètre, cas prévu par la règle 7 de `CLAUDE.md`.

Corrigé par `assets/js/contact-form.js`, qui se branche sur tout formulaire portant `data-contact`. Le message reste à l'écran, un bouton ouvre la messagerie du visiteur avec le texte déjà écrit, et le téléphone de JB sert de repli. **Aucune infrastructure nouvelle**, parce que ce choix revient à Yoan.

**Contrôle négatif** : en retirant l'attribut `data-contact`, le parcours retrouve l'ancien comportement et échoue en le nommant.

### D-083, Les pages de l'Académie n'offrent aucun moyen de joindre JB

Relevé, non corrigé, parce que c'est une décision éditoriale.

| Page | Téléphone | Courriel | Formulaire |
|---|---|---|---|
| `index.html` | aucun | aucun | aucun |
| `academie.html` | aucun | aucun | aucun |
| `academie/karting-adulte.html` | aucun | aucun | aucun |
| `academie/competition.html` | aucun | aucun | aucun |
| `academie/karting-enfant.html` | 1 | aucun | aucun |
| `coaching.html` | aucun | 5 | aucun |
| `track.html` | aucun | 3 | l'inscription |

Un visiteur qui lit la page Compétition et veut appeler doit descendre jusqu'au pied de page. Le seul appel à l'action visible en haut de toutes les pages est le bouton or du menu, qui mène à la **création d'un compte**, pas à une prise de contact.

**À trancher par Yoan** : le bouton or du menu reste-t-il sur la création de compte, ou devient-il un appel à joindre JB ?

### D-084, Une table pour les messages, écrite et non appliquée

Le repli par messagerie ne marche pas pour qui lit son courrier dans un navigateur sans logiciel configuré. `outil-dev/migrations/2026-08-08-table-messages.sql` ferme ce trou.

**Elle n'est pas appliquée**, et pas seulement par prudence : appliquée seule, elle ferait arriver les messages dans une table que personne ne regarde. Il faut d'abord une section Messages dans le dashboard, qui est un chantier.

### D-085, Un banc d'essai qui gardait son profil m'a fait croire que la correction ne marchait pas

Trois essais de suite ont montré l'ancien comportement après la correction. Le script se chargeait pourtant, le formulaire était trouvé. C'était le profil Chromium réutilisé d'un essai à l'autre, qui servait la page d'avant.

Les outils de `outil-dev/` n'avaient pas ce défaut, ils créent un profil neuf à chaque exécution. `parcours.js` coupe désormais le cache en plus, parce qu'un parcours qui recharge la page en cours de route pourrait relire un fichier d'avant la correction qu'il teste.

---

## 8 août 2026, la chaîne d'inscription entière

### D-078, La clé étrangère est corrigée, le site peut enfin prendre une inscription

Yoan a répondu « continue » après avoir lu D-075. Migration appliquée.

Vérifié après coup, rôle `anon`, transaction annulée :

| Essai | Résultat |
|---|---|
| la contrainte vise | `events` |
| le corps exact que le site envoie | **accepté** |
| un identifiant qui n'existe nulle part | refusé, la contrainte protège toujours |
| relecture par un anonyme | 0 ligne |
| relecture par JB | 1 ligne |

Le troisième essai est le contrôle qui compte : repointer la contrainte ne l'a pas désarmée.

`track_days` n'est pas supprimée.

### D-079, Le formulaire vérifié de bout en bout, dans le navigateur

Rempli et envoyé pour de vrai depuis Chromium. Le corps construit par la page :

```
{"user_name":"Jean Dupont","prenom":"Jean","nom":"Dupont",
 "email":"jean.dupont@exemple.fr","telephone":"0612345678",
 "coaching_requested":false,"avec_vehicule":false,"avec_coaching":false,
 "event_id":"4f6bdf5a-...","statut":"en_attente"}
```

C'est exactement le corps que la base accepte. Les deux moitiés de la chaîne sont vérifiées séparément et se rejoignent au caractère près. Ce qui reste non vérifié est les deux moitiés tournant ensemble sur le réseau, faute d'accès depuis ce poste.

Le chemin d'échec a été éprouvé au passage, Supabase étant injoignable ici : le formulaire reste à l'écran avec ses valeurs, aucune confirmation n'apparaît, et le message donne le 06 60 18 87 87.

### D-080, Deux parcours d'inscription qui n'écrivent jamais en base

`fetch` est remplacé le temps du clic. La requête est capturée au lieu de partir, la réponse est simulée. Les deux parcours sont donc jouables partout, y compris chez Yoan, sans semer une ligne de test dans la base de JB.

Le premier fige le contrat entre ce que la page envoie et ce que la base attend, c'est-à-dire exactement ce qui a manqué pendant des mois. Le second interdit qu'un échec se déguise en confirmation.

**Contrôles négatifs** : en supprimant l'email du corps, le premier échoue en le nommant. En rebranchant la confirmation sur le `catch`, le second échoue en le disant. Les deux savent donc dire non.

### D-081, Deux identifiants manquants dans track.html

`confirm-email` et `sessions-count` étaient écrits par le script et absents de la page. Aucun ne plantait, tous deux étaient protégés par un `if`, et rien ne s'affichait.

`confirm-email` est ajouté dans l'écran de confirmation. Il rappelle l'adresse saisie, pour qu'une faute de frappe se voie : sans cela JB ne peut jamais joindre le pilote, et le pilote croit sa place réservée.

`sessions-count` devait afficher « X dates, Y inscriptions ouvertes ». Le code est retiré plutôt que de lui inventer une place dans la page. **Où le mettre est une décision de Yoan.**

---

## 8 août 2026, la racine, suite

### D-075, Le formulaire d'inscription n'a jamais pu écrire une seule ligne

**La clé étrangère `inscriptions.event_id` pointe vers `track_days`, pas vers `events`.** Le site envoie l'identifiant tel qu'il vient de `events`. La base refuse donc chaque inscription.

Vérifié en base, rôle `anon`, dans une transaction annulée :

| Essai | Résultat |
|---|---|
| identifiant venu de `events`, ce que le site envoie | **refusé** |
| sans identifiant du tout | accepté |
| identifiant venu de `track_days` | accepté |

Les deux derniers sont les contrôles : ils montrent que l'insertion fonctionne et que seule la cible de la contrainte fait échouer le premier.

**C'est la vraie raison des zéro inscriptions**, et non les droits ni le formulaire. Le mensonge de la confirmation, corrigé le 7 août par D-052, affichait donc « inscription enregistrée » sur un refus de la base.

`track_days` est morte : une ligne créée le 24 mars 2026, pour une date du 15 juin déjà passée, avec une colonne `votes_count` héritée du vote retiré. **Aucun fichier du dépôt ne la nomme.**

Migration écrite dans `outil-dev/migrations/2026-08-08-inscriptions-vers-events.sql`, avec un garde-fou qui interrompt si des inscriptions orphelines existaient, et son retour arrière. **Non appliquée**, en attente de Yoan. `track_days` n'est pas supprimée : supprimer une table est irréversible.

### D-076, La migration des droits est appliquée

Yoan a répondu « applique la migration » le 8 août. Faite.

Vérifié après coup, en transaction annulée, sur une écriture réelle dans `events` :

| Qui | Lignes modifiables |
|---|---|
| admin connecté | 1 |
| client connecté | 0 |
| visiteur anonyme | 0 |

Et sur `inscriptions` : un anonyme peut écrire, ne peut rien relire, JB relit tout. Le formulaire public n'a rien perdu.

Plus aucune policy n'interroge le claim de haut niveau.

### D-077, Le prototype gagne les cinq modes et le seuil de rentabilité

Choix de Yoan face à trois propositions. `outil-dev/prototype/evenements.html` permet désormais de choisir un mode et de voir ce qu'il change : ce que JB engage, le risque, qui vend, et surtout **ce que le site peut faire**. Sur un événement organisé par un tiers, le bouton devient « voir chez l'organisateur » au lieu de « s'inscrire ».

Une simulation compare les cinq modes à coût égal. Aucun chiffre n'est inventé : le coût part de zéro et attend d'être saisi, le prix vient de ce que la base facture.

**La ligne qui compte est le seuil**, le nombre de pilotes nécessaire pour couvrir les frais avancés. Dans les modes sans frais avancés il vaut un, ce qui donne raison à la phrase de Yoan : « même un seul client génère des bénéfices ». Avec un circuit loué en entier à 1 800 € et 195 € par pilote, il en faut dix.

**Réserve honnête** : un box et un circuit entier ne coûtent pas la même chose. Les cinq colonnes se lisent à coût égal, pour voir la mécanique de chaque mode, pas pour les départager. C'est écrit sur la page.

---

## 8 août 2026, la racine

### D-073, Le rôle admin n'est pas là où les policies le cherchent

**C'est la cause première de « rien ne fonctionne dans le dashboard ».**

Sept policies sur huit cherchent le rôle applicatif dans `auth.jwt() ->> 'role'`. Supabase met toujours `authenticated` dans ce claim pour un utilisateur connecté, jamais `admin`. Le rôle vit dans `user_metadata`, et c'est bien là que `admin.js` va le chercher.

Vérifié en base avec un jeton d'admin simulé :

| | valeur |
|---|---|
| `auth.jwt() ->> 'role'` | `authenticated` |
| `auth.jwt() -> 'user_metadata' ->> 'role'` | `admin` |
| policy actuelle | **false** |
| policy corrigée | true |

**Contrôle négatif** : avec `user_metadata.role = 'client'`, la policy corrigée rend `false`. Elle sait dire non, elle n'ouvre pas à tout le monde.

Une seule policy emploie le bon chemin, `content_admin_write` sur `site_content`. C'est exactement pourquoi le live-editor est la seule fonction d'administration qui ait jamais marché.

**Ce que ça empêche** : JB ne peut ni ouvrir une date, ni la masquer, ni la supprimer, ni en créer une. Il ne peut pas lire les inscriptions, donc si un client s'inscrivait demain il ne le verrait jamais. Ni ajouter un circuit, ni publier un document, ni voir la liste des utilisateurs, ni modérer un fil dont il n'est pas l'auteur.

**Conséquence sur les corrections du 8 août** : les boutons du dashboard réparés dans D-061 et D-062 enverront désormais une requête correcte, que la base refusera. Le code était faux et les droits aussi. Corriger l'un sans l'autre ne donne rien de visible.

La migration est écrite dans `outil-dev/migrations/2026-08-08-role-admin-dans-les-policies.sql`, avec sa vérification et son retour arrière. **Elle n'est pas appliquée.** Changer le contrôle d'accès d'une base de production est une décision de Yoan, d'autant qu'il a dit ne pas avoir besoin d'un dashboard fonctionnel à ce stade.

**Ce que la migration n'ouvre pas** : rien de public ne change. Les lectures publiques et l'insertion publique dans `inscriptions` ne sont pas touchées. Un visiteur anonyme n'a pas de `user_metadata.role`, donc aucune policy corrigée ne lui répond oui.

### D-074, Zéro inscription depuis toujours, et l'explication

La table `inscriptions` compte zéro ligne. La policy d'insertion publique est pourtant correcte, `with check (true)` : le formulaire du site **peut** écrire.

Deux raisons possibles subsistent, et elles ne s'excluent pas. Personne ne s'est jamais inscrit. Ou quelqu'un l'a fait et JB ne l'a jamais su, faute de pouvoir lire la table, D-073. Le formulaire mentait par ailleurs sur sa confirmation jusqu'au 7 août, D-052.

La table `users` publique est vide elle aussi, alors qu'un compte existe dans `auth.users`. Relevé, non traité.

---

## 8 août 2026, les événements réels

### D-067, La page Événements proposait six dates déjà passées

La requête de `track-render.js` n'avait aucun filtre de date. Le 8 août, la page affichait neuf dates dont six révolues, du 3 avril au 5 juillet, toutes avec le badge « Inscriptions ouvertes » et un bouton « S'inscrire ».

Filtre `date_event=gte.aujourd'hui` ajouté. Le calcul se fait côté navigateur pour que le jour même d'un événement reste affiché jusqu'à son terme.

**Ce que ça change à l'écran** : la page passe de neuf cartes à trois.

### D-068, Deux blocs de `track-render.js` auraient ouvert la mauvaise date

Le fichier rechargeait les mêmes événements dans deux blocs supplémentaires et rattachait les boutons d'inscription **par position** : le premier bouton recevait le premier événement de leur requête.

Les listes n'ont jamais eu la même définition, l'une filtrant sur `status=eq.Open` et l'autre non. Avec le filtre de date de D-067 elles n'ont même plus la même longueur. Vérifié sur les données réelles : les trois boutons affichés auraient ouvert la fiche d'une journée du 3 avril, du 17 avril et du 9 mai. Un visiteur se serait inscrit à une date révolue en croyant réserver celle qu'il venait de lire.

Les deux blocs sont supprimés. La grille porte déjà l'identifiant de chaque événement dans un attribut `data-` et le lit au clic.

**Retiré au passage** : trois appels à `renderDots` avec des chiffres inventés, « Brignoles 8/12 », « Cuges 4/10 », « Ricard complet », qui visaient des identifiants absents de `track.html` et ne faisaient rien.

### D-069, Un prototype de suivi plutôt qu'un dashboard fonctionnel

Demande de Yoan : « j'ai pas besoin que le dashboard soit fonctionnel à ce stade, tu pourrais faire juste des prototypes en attendant, tu traques les 5 prochains événements et tu les mets, qu'on ait du concret ».

`outil-dev/prototype/evenements.html` s'ouvre dans un navigateur, hors du site, et n'écrit rien. Il montre les dates réelles de la base et affiche en rouge les quatre informations que la table ne sait pas stocker.

**Ce qu'il rend visible** : il reste quatre dates sur l'année 2026, dont une qui n'est pas publique. C'est le chiffre qui compte.

### D-070, Aucune date extérieure n'a été saisie, faute de source vérifiable

La recherche a nommé sept sources de veille : `trackdays.fr`, `calendrier-piste.fr`, `europatrackdays.com`, `circuitduvar.com`, `sambucdrivingacademy.fr`, `circuitpaulricard.com` et l'ancien site `jbemeric.com/calendrier`.

**Aucune n'a pu être ouverte.** Le poste de travail bloque tout accès à ces domaines. La recherche rend un résumé qu'il est impossible de confronter à la source.

Rien n'a donc été écrit dans `events`. Recopier des dates non vérifiées serait la faute de D-065 en plus grave : un client se déplacerait.

### D-071, `robots.txt` écarte l'atelier, la documentation et les archives

`netlify.toml` publie la racine entière. `outil-dev/`, `docs/` et `old/` partent en ligne avec le site depuis toujours. Rien n'y renvoie, mais autant le dire aux robots.

### D-072, Les pages HTML de l'atelier ne sont pas auditées comme des pages du site

Le prototype ajoutait trois relevés hors périmètre, sur l'absence de canonique et de description. Un prototype ouvert en local n'a pas à en avoir. `outil-dev/` est écarté de la liste des pages dans `contexte.js`, ses scripts restant dans le contexte pour que la règle de syntaxe continue de les lire.

---

## 8 août 2026, le dashboard des événements

### D-060, Le vote disparaît, du site et du dashboard

Décision de Yoan, mot pour mot : « y a plus besoin de vote car même un seul client génère des bénéfices ».

Retiré : l'onglet « Vote en cours » de la page Événements, la phrase d'accroche qui promettait l'ouverture à cinq pilotes, la question de FAQ qui décrivait le mécanisme, les deux fonctions `vote` de `track-render.js`, la section « Votes Potential » du dashboard, sa fonction `loadVotes`, son entrée de menu, son indicateur, et le CSS devenu mort dans `admin.css` et `track.css`.

**Raison** : le seuil de cinq pilotes venait du modèle où JB louait la piste entière et devait la remplir pour ne pas perdre d'argent. Il loue désormais un box, ou se greffe sur l'événement d'un autre. Il sort gagnant dès le premier inscrit. Le vote ne protégeait plus rien.

**Ce que le vote faisait vraiment** : rien. Le compteur vivait dans une variable du navigateur et disparaissait au rechargement. Le visiteur lisait « Votre vote est enregistré » alors qu'aucune requête ne partait. Retirer ce mécanisme supprime aussi ce mensonge.

**Conservé** : la colonne `nb_votes` et la table `votes` en base. Supprimer des colonnes est irréversible et demande la validation de Yoan. Le code n'écrit plus dedans.

**Le statut `Potential` survit au vote.** Il désigne maintenant une date que JB prépare et n'a pas encore ouverte. Il se gère dans la table Événements, avec les autres, par le bouton « → Open ». L'indicateur du dashboard s'appelle désormais « En préparation ».

### D-061, Une seule fonction `loadEvents`, et le filtre du dashboard remarche

`assets/js/admin.js` contenait **deux** fonctions `loadEvents` concurrentes. La déclaration lue au chargement rendait dans `#v-sessions table tbody`. L'affectation sur `window`, celle que le HTML appelle par `onchange="loadEvents()"`, écrivait dans `#events-tbody`, un identifiant **absent du HTML**.

**Ce que ça donnait chez JB** : la liste s'affichait au chargement, puis le filtre Statut et la case Rechercher ne répondaient plus. Une exception partait dans la console, invisible.

Corrigé : le `tbody` porte l'identifiant `events-tbody`, la version morte est supprimée, il reste une seule fonction.

**Défaut trouvé dans la version vivante au passage** : son bouton de publication passait `${!vis}` où `vis` contenait déjà du HTML. La négation d'une chaîne non vide vaut toujours faux, donc « Publier » envoyait `visible_site = false`. Le bouton ne publiait jamais rien.

### D-062, Aucun identifiant ne s'écrit plus dans un attribut `onclick`

Sept boutons du dashboard construisaient leur gestionnaire ainsi :

```
onclick="setStatus(53713c81-583c-43b6-a6c9-0b108ae18b48,'Open',this)"
```

Les clés de toutes les tables sauf `circuits` sont des UUID. Ce texte n'est pas du JavaScript : le navigateur lève une `SyntaxError` au moment du clic, sans rien afficher. Un banc d'essai monté pour l'occasion montre que l'ancienne écriture échoue sur un identifiant réel **et** exécute du code venu de la base si l'identifiant en contient.

Ces sept boutons dormaient dans la version morte de `loadEvents` et dans la table du forum. Ils auraient mordu le jour où quelqu'un aurait réparé l'identifiant du `tbody`, c'est-à-dire aujourd'hui.

Remplacé par une mécanique unique : l'action, la clé et l'argument passent par des attributs `data-`, relus par un seul écouteur posé sur le document. Plus aucune valeur venue de la base n'est interprétée comme du code, quel que soit le type de la clé.

**Universel au sens de `CLAUDE.md` section 5** : la correction ne vaut pas pour les événements, elle vaut pour tout tableau du dashboard, présent et futur.

### D-063, Tous les événements sur le dashboard, pas seulement les futurs

Le dashboard filtrait sur `date_event >= aujourd'hui`. Sept des onze dates de la table, d'avril à juillet 2026, étaient invisibles pour JB. Il ne pouvait ni consulter une session qu'il venait de faire tourner, ni corriger une erreur de saisie dessus.

Demande de Yoan : « tous les event doivent être sur le dashboard de mon père ».

Le filtre de date par défaut est retiré. Un sélecteur Période (Tous, À venir, Passés) reste offert : c'est un choix que JB fait, pas une amputation qu'il subit. L'encart « Prochaines dates » du tableau de bord continue de montrer les cinq prochaines, calculées et non découpées en tête de liste.

### D-064, La page Événements ne laisse plus personne devant « Chargement du calendrier… »

La grille des dates ne contient qu'un mot d'attente que `track-render.js` remplace. Son `catch` disait « garder le contenu statique si Supabase échoue », or il n'y a aucun contenu statique. Une panne de la base, un téléphone qui perd le réseau ou une simple lenteur laissaient le visiteur devant ce mot, indéfiniment, sans un numéro à appeler.

Deux messages de repli s'affichent désormais, avec le téléphone et le courriel de JB : un quand la base ne répond pas, un quand elle répond mais qu'aucune date n'est ouverte.

### D-065, Une règle d'audit sur les coordonnées de JB

En écrivant le message de repli ci-dessus, j'ai **inventé un numéro de téléphone**. Le 06 08 33 10 76 n'appartient à personne dans ce projet. Il a passé l'audit, la fumée et les parcours : c'est un lien `tel:` parfaitement valide vers un numéro parfaitement syntaxique. Seule une lecture manuelle l'a attrapé.

`outil-dev/audit/regles/contacts.js` déclare les coordonnées légitimes et refuse toute autre. Elle vérifie aussi que le texte affiché correspond au numéro composé, le piège classique du copier-coller.

**Raison** : sur un site dont le principal appel à l'action est « appelez JB », un numéro faux coûte un client par visiteur qui le compose. C'est le défaut le plus cher du site pour le moins de code.

Trois numéros cohabitent aujourd'hui, tous déclarés : le portable 06 60 18 87 87 (partout), le fixe 04 42 32 87 87 (mentions légales). **Un `06 00 00 00 00` traîne quelque part hors périmètre, laissé tel quel.**

### D-066, Les parcours distinguent une page cassée d'un réseau coupé

Deux parcours ajoutés sur la page Événements ont échoué en annonçant « aucune date affichée ». Le site n'y était pour rien : le poste ne joignait plus Supabase ni le CDN.

Un outil qui ne sait pas faire cette différence ment dans les deux sens, et c'est le sens favorable qu'on croit. Les parcours marqués `besoinBase` sont désormais déclarés non concluants quand la base est injoignable, au lieu d'être comptés en échec.

---

## 8 août 2026, l'archivage

### D-057, La page voitures part aux archives

**Demande de Yoan** : « Mets voiture dans archives. »

`paddock/nos-voitures.html` et `assets/css/nos-voitures.css` sont déplacés dans `old/pages-archivees/`. Déplacés, pas supprimés, comme les fichiers morts du 1er août.

**Elle était déjà morte.** Sa ligne 10 portait `<meta http-equiv="refresh" content="0;url=track.html#voitures">` : elle se sabordait au chargement et personne ne la voyait, ni visiteur, ni moteur de recherche. Rien ne la citait sauf `routes.js`.

Retirés avec elle : l'entrée `voitures` de `routes.js`, ses raccourcis dans `_redirects`, et l'entrée de menu « Votre voiture » qui pointait sur `track.html#voiture-perso`, ancre inexistante. Cela règle la faute laissée ouverte en D-056.

**Vérifié après coup** : zéro faute à l'audit, les dix-neuf pages se chargent sans erreur, les neuf parcours passent.

### D-058, Une seule page était réellement en chantier

**Demande de Yoan** : « fais de même avec les pages en chantier. »

Vérification faite avant d'archiver quoi que ce soit d'autre. Les seules candidates étaient `paddock/articles.html` et `paddock/article.html`, marquées en chantier dans le relevé parce que leur contenu est rendu en JavaScript.

**Elles portent du vrai contenu** : 51 documents, 29 sujets de forum et 25 réponses en base. Les archiver supprimerait de la matière. Elles restent.

Les pages `admin/` sont l'outil de travail de JB et les pages `legal/` sont obligatoires. Il ne restait donc que la page voitures.

### D-059, On ne parle plus des pages hors périmètre

Reproche de Yoan : « tu m'as gonflé à toujours me parler de pages qu'on a jamais travaillé, et ça me gonfle ».

Il a raison, et le défaut était dans mes réponses, pas dans l'outil : l'audit range déjà le hors périmètre à part et le masque par défaut. C'est moi qui les remontais quand même.

Nouvelle règle, `CLAUDE.md` section 4 point 8 : ne jamais mentionner une page hors périmètre à Yoan, ni pour signaler, ni pour proposer, ni en passant. Sauf si elle casse quelque chose du périmètre, et alors en disant en quoi.

---

## 8 août 2026, le hero qui débordait

### D-054, L'audit ne voyait pas les liens construits en JavaScript

La règle `liens` lisait `p.sansScripts`, c'est-à-dire le HTML **privé de ses balises script**. Une ancre écrite dans du code lui était donc invisible. Elle annonçait zéro ancre cassée alors qu'il y en avait cinq.

**Deux familles ajoutées.**

Les ancres construites en JavaScript, résolues via `routes.js` : `R.track + '#voiture-perso'` devient `/track.html#voiture-perso`, vérifiable.

Les ancres qui visent une autre page. `href="coaching.html#amateur"` était accepté sans jamais regarder si `coaching.html` porte cet identifiant.

**Précaution** : les identifiants fabriqués par un script comptent comme présents, `ctx.pages[].idsJs`. Sans ça, toute ancre vers `palmares.html`, rendue entièrement en JavaScript, passerait pour cassée.

### D-055, Deux ancres manquantes envoyaient les visiteurs de l'accueil au mauvais endroit

`sync-mirror.js` aspire les deux offres de `coaching.html` dans l'accueil et les lie à `coaching.html#amateur` et `#competition`. **Aucune des deux ancres n'existait.** Un visiteur qui cliquait sur « Coaching compétition » depuis l'accueil atterrissait en haut de la page de coaching, à lui de retrouver l'offre.

Corrigé en donnant leur identifiant aux deux cartes d'offre. Aucune section créée, aucun texte touché : les liens existaient déjà, il leur manquait leur cible.

**Sans risque pour le live-editor** : il ignore les éléments qui contiennent un lien ou un champ, et ces deux cartes en contiennent. Leur donner un `id` ne décale aucune clé.

Un parcours de `parcours.js` clique désormais cette carte depuis l'accueil et vérifie l'arrivée.

### D-056, Une entrée de menu mène nulle part, décision à Yoan

« Stages & Track-Days » puis « Votre voiture » pointe sur `track.html#voiture-perso`. Cette ancre n'existe pas et n'a jamais existé. Le sujet est traité dans la page, à l'intérieur de la section `#trackdays`, sans bloc propre.

**Non corrigé volontairement.** Les deux issues touchent le menu, et D-011 le réserve à Yoan. Soit l'entrée disparaît, soit elle pointe sur `#trackdays`, ce qui ferait deux entrées vers la même ancre. La page Événements étant destinée à être refondue, la question se reposera de toute façon.

Signalé dans `docs/05` depuis le 1er août, jamais tranché.

### D-052, La confirmation d'inscription ne ment plus

`track-render.js` envoyait l'inscription puis affichait l'écran de confirmation **sans attendre la réponse**, avec un `.catch(function(){})` vide qui avalait toute erreur. Un visiteur pouvait repartir persuadé d'avoir sa place alors que rien n'était enregistré. Invisible côté client, invisible côté JB.

Désormais la confirmation n'apparaît que si l'écriture a réussi. En cas d'échec, le formulaire reste à l'écran avec ses valeurs, et un message donne le téléphone et l'email de JB. Le message est créé en JavaScript plutôt qu'écrit dans `track.html` : aucun balisage à maintenir, et il survivra à la refonte de la page.

**Vérifié dans les deux sens**, en profitant de ce que le réseau de cette machine bloque Supabase. Ancienne version : confirmation affichée malgré l'échec. Version corrigée : confirmation absente, message présent.

**Retiré au passage** : `car_model: tel`, qui écrivait le numéro de téléphone dans la colonne du modèle de voiture. Il n'existe aucun champ voiture dans la page, c'était un copier-coller. La colonne `telephone` portait déjà la valeur.

### D-053, Un tiret cadratin vivait dans la table des événements

Cinq événements portaient « Caterham — Voiture perso » ou « Caterham — Fin de saison » dans leur colonne `type`, affichée sur les cartes de `track.html`. L'interdit numéro un, servi aux visiteurs.

Remplacé par le point médian, convention D-015 pour des libellés coordonnés de même rang.

**Ce que ça apprend.** `base.js`, écrit le matin même, ne regardait que `site_content`. Une table de données peut porter de la rédaction. Il lit maintenant aussi `events.type`, et un type d'événement y apparaît comme une ligne ordinaire sous une clé qui dit où le corriger.

C'est la troisième fois qu'un outil de vérification se révèle incomplet le jour de son écriture. Le contrôle négatif dit si un outil voit ce qu'il regarde, il ne dit pas s'il regarde au bon endroit.

### D-051, Deux feuilles oubliaient de soustraire la hauteur de la nav

`competition.css` et `karting.css` déclaraient `.hero { min-height: 100svh }`. La nav fait 56 pixels et occupe le flux au-dessus. Le hero commençait donc à 56 et s'étendait sur une hauteur d'écran entière, débordant de 56 pixels exactement, sur toute hauteur d'écran.

Onze autres déclarations du site écrivent `calc(100svh - 56px)`, dont `academie.css`, `coaching.css`, `index.css`, `track.css` et `snap.css`. Ces deux-là étaient les seules à l'oublier.

**Trois pages du périmètre concernées** : `academie/competition.html`, `academie/karting-adulte.html`, `academie/karting-enfant.html`.

**Mesuré, pas estimé.** Avant : la barre de statistiques finissait 56 pixels sous le bas de l'écran, en 800, 900 et 1000 pixels de haut. Après : zéro débordement en 900 et 1000. En 800 il reste 35 pixels, mais là le contenu ne tient réellement pas et `min-height` joue son rôle.

**Correction d'une affirmation fausse que j'avais faite le 7 août.** J'avais écrit en 6.14bis du relevé que les deux boutons d'entrée tombaient sous la ligne de flottaison, et j'avais attribué la cause au padding et à la taille du titre. La mesure dit l'inverse : les boutons étaient visibles, c'est la barre de statistiques qui débordait, et la cause n'a rien à voir avec la typographie. J'avais estimé au lieu de mesurer, et j'avais laissé le défaut en attente d'une décision de direction artistique qui n'avait pas lieu d'être. C'était un bug, pas un choix.

**Vérifié sans régression.** `karting.css` porte `overflow:hidden` sur son hero, donc réduire la hauteur pouvait couper du contenu. Contrôle fait : 4 pixels de dépassement, identiques avant et après la correction, donc un arrondi préexistant et sans rapport.

---

## 7 août 2026, l'écriture et la page JB

### D-046, L'antithèse est nommée, illustrée, et comptée

**Demande de Yoan** : « sur le site il y a plein de phrases du type "blablabla" pas un "blablabla", c'est typiquement le genre de phrase IA que je déteste et qu'un être humain détecte. »

L'interdit existait depuis le 1er août, en une ligne : « pas de ce n'est pas X, c'est Y ». Il n'a pas pris. Trois raisons, et la troisième est la plus gênante.

1. **Il était abstrait.** Aucun exemple, donc rien à reconnaître.
2. **Il ne nommait qu'une variante sur cinq.** La forme dominante sur le site est « affirmation, virgule, négation d'un contre-exemple », qui n'était pas décrite.
3. **Les fichiers de consignes employaient eux-mêmes la tournure en l'interdisant.** Six occurrences dans `docs/04-contenus-seo.md` et `.claude/agents/jbe-editorial.md`. La consigne enseignait par l'exemple le contraire de ce qu'elle demandait.

**Ce qui change.** `docs/04` section 1.1 décrit la forme, donne cinq exemples pris sur le site, explique pourquoi un humain la détecte, et donne la réparation. Le contre-exemple est toujours un homme de paille : personne n'a jamais prétendu que JB formait des promeneurs. La seconde moitié n'apporte rien, elle sert à faire sonner la première. La réparation tient en trois mots : dire et s'arrêter.

Les six occurrences dans les consignes sont corrigées.

### D-047, Une règle d'audit compte les tournures

`outil-dev/audit/regles/ton-ia.js`. Six tournures dans le périmètre au 7 août, sur l'accueil, l'Académie, le Coaching et la Compétition.

**Toujours un signal, jamais une faute.** Le français emploie « pas » à longueur de phrase pour de bonnes raisons. Seul un humain sait si le contre-exemple est un homme de paille ou une précision utile.

**Elle surveille aussi les consignes**, puisque c'est là que le défaut s'était installé. Avec une exception : un exemple cité entre guillemets pour montrer le défaut n'est pas le défaut, sinon la règle signale la documentation qui la décrit.

**Les textes du site ont été corrigés le lendemain**, sur autorisation de Yoan. Voir D-049.

### D-050, La base de données contredisait trois décisions, et l'audit ne le voyait pas

Demande de Yoan, 8 août : « il faut que tu mettes aussi à jour Supabase. »

Le live-editor sert la base avant le HTML. Corriger un fichier ne change donc rien pour un visiteur si un texte existe en base sous la même clé. Onze lignes ont été supprimées, toutes en violation d'une décision déjà prise.

**D-008, l'offre morte.** Cinq lignes vendaient encore le Challenge et sa dotation. La pire : « Le vainqueur du Challenge prend le volant d'une BMW 325i HTCC, voiture, mécanique, licence FFSA, inscriptions. Zéro frais. » Une autre promettait « pour les meilleurs une voiture de course à la clé », retirée du HTML le 6 août et toujours servie depuis la base.

**D-007, l'interdit absolu.** `karting__jbe-u-23` contenait un tiret cadratin, « pièges — avant que vous ne démarriez ». L'audit annonçait zéro tiret sur tout le site.

**D-015, l'antithèse.** Cinq lignes, dont « L'Académie n'est pas une journée isolée. C'est un chemin », « Un pilote ne s'invente pas. Il se construit », « Certaines écoles vendent un parcours type. Ici on part de votre situation », et « On ne vend pas une journée isolée, on construit votre progression ».

**Supprimées plutôt que réécrites.** Le HTML corrigé reprend la main, et il ne peut plus diverger d'une copie en base.

**Ce que ça dit de l'outillage, et c'est le point important.** L'audit lit les fichiers. Il ne voit pas la base. Pendant trois jours il a annoncé zéro tiret cadratin, zéro offre morte et zéro antithèse pendant que la base servait les trois aux visiteurs. Toutes les vérifications de cette période ont ce trou.

La clé publique Supabase est déjà dans le code du site, donc un outil peut lire la table sans secret et lui appliquer les mêmes règles. À construire, sur accord de Yoan.

**Non corrigé, signalé.** La table contient encore des fautes de frappe et des chiffres périmés issus des tests de Yoan : « tet la dernière », « 40 ANs d'experience », « Jb  emeric », un « Merci » resté en fin de phrase sur le coaching, « 39 ans de compétition. Une seul école » et « quatre façons de progresser » alors que le site en annonce trois. Ce sont ses données, pas des violations de décision.

### D-049, Les six tournures du périmètre sont réécrites, base de données comprise

Autorisation de Yoan, 7 août : modifier le texte de l'accueil, de l'Académie, du karting adulte et enfant, du Coaching et de la Compétition.

| Page | Avant | Après |
|---|---|---|
| `index.html` | JB EMERIC encadre, **pas des volontaires diplômés la veille** | C'est Jean-Baptiste Emeric qui encadre, du briefing au dernier tour |
| `academie.html` | **Pas de pilote automatique, pas de talent supposé** | Le chrono dit ce que vous savez faire aujourd'hui |
| `academie.html` | Je l'ai vécu en compétition. **Pas dans un manuel.** | Je l'ai vécu en compétition. Sur la piste, sous pression |
| `coaching.html` | Vous avez des chronos, **pas les résultats que vous méritez** | Vous tournez vite et vous finissez quand même derrière |
| `coaching.html` | Il sait ce qu'on ressent dedans, **pas juste ce qu'il faut faire** | Il sait ce qu'on ressent quand l'arrière décroche |
| `competition.html` | forme des pilotes qui courent en championnat, **pas des clients qui se promènent** | forme des pilotes qui prennent le départ en championnat |

`karting-enfant.html` et `karting-adulte.html` n'en portaient aucune.

**Le point qui aurait fait rater la correction.** Deux de ces textes existaient aussi dans Supabase, `academie__jb-quote-formateur` et `academie__txt-3`, saisis en avril. Le live-editor sert la base avant le HTML, donc corriger le fichier seul n'aurait rien changé pour un visiteur. Les deux lignes ont été mises à jour, et le cache local de la page synchronisé.

**Un piège de vérification à connaître.** Sur cette machine, `cdn.jsdelivr.net` est bloqué, donc `live-editor.js` ne se charge jamais et la page affiche toujours son HTML. Un rendu local ne prouve donc rien sur ce que voit un visiteur dès qu'un texte existe en base. Il faut interroger Supabase.

**Reste à trancher.** Ces deux lignes recopiées en base écraseront toute future modification du HTML sur ces deux éléments. Les supprimer rendrait la main au fichier, ce qui vaudrait mieux pendant une phase de restructuration. Décision de Yoan.

### D-048, JB aura sa page, et le palmarès ira dedans

**Décision de Yoan** : « on peut faire une page JB et on pourrait y mettre le palmarès dedans ».

**Ce qui l'a motivée.** Son histoire est aujourd'hui racontée six fois : trente-huit mentions de 1988, du titre de Champion de France ou des quarante ans, réparties sur l'accueil, l'Académie, le Coaching, le karting adulte, Paddock et le palmarès. C'est le principe scalable violé sur le contenu.

**Reste ouvert** : est-ce que cette page occupe une entrée de menu, ou est-elle seulement atteignable depuis l'accueil, le pied de page et les endroits où la crédibilité de JB est l'argument ? Le menu dit ce qu'on vend, et lui n'est pas un produit, il est la raison d'acheter.

---

## 7 août 2026, est-ce que le site fonctionne

### D-044, Un outil dit si les pages tournent, pas seulement si elles sont bien écrites

`outil-dev/fumee.js`. Il ouvre chaque page dans un vrai navigateur et rapporte les exceptions JavaScript, les messages d'erreur de la console et les requêtes en échec. Sans dépendance : Chromium est déjà là, et Node 22 fournit un client WebSocket, donc le protocole DevTools suffit.

```
node outil-dev/fumee.js            les 9 pages du périmètre
node outil-dev/fumee.js --tout     tout le site
```

**Pourquoi il fallait ça.** L'audit lit des fichiers. Il ne saura jamais dire qu'une page plante. Personne n'avait jamais vérifié que les pages se chargent sans erreur, et la première exécution en a trouvé une vraie.

**Deux précautions apprises en le construisant.** Les hôtes extérieurs, Google Fonts, jsDelivr, Supabase, YouTube, sont comptés à part : leur échec depuis un bac à sable ne dit rien sur le site, et les mélanger rend le rapport illisible. Et chaque page s'ouvre dans un **onglet neuf** : réutiliser le même onglet paraissait économique et accusait la mauvaise page, un script lent se déclenchant après la navigation suivante. Deux pages ont ainsi été accusées d'une erreur qui ne se reproduisait pas seule.

### D-045, Un script chargé en module se vérifie en tant que module

`assets/js/admin.js` portait **sept chaînes cassées** : `font-family:'DM Mono'` à l'intérieur de chaînes à guillemets simples, des apostrophes françaises non échappées, un en-tête CSV et un `join` coupés par un vrai retour à la ligne. Le fichier étant chargé en `type="module"`, le module entier était rejeté : le tableau de bord admin ne fonctionnait pas du tout.

**Le plus gênant est que la règle d'audit lançait déjà `node --check` dessus, et qu'il répondait « valide ».** Les mêmes octets, copiés dans un fichier `.mjs`, échouent immédiatement. Vérifié et reproduit à partir de la version en dépôt.

La règle détermine désormais le mode de chargement en lisant les pages, et vérifie en tant que module tout script chargé ainsi. Un script classique reste vérifié en script, sinon le mode strict des modules produirait de fausses alertes. Contrôlée sur témoin : la version cassée est signalée avec sa ligne, la version corrigée passe.

**C'est le deuxième défaut de ce type.** Le 4 août, `track-render.js` ne s'évaluait pas non plus, pour la même raison, et le calendrier de `track.html` n'existait tout simplement pas. La leçon n'avait été qu'à moitié tirée.

---

## 7 août 2026, les images

### D-038, Une règle compare les empreintes des images, pas leurs noms

`outil-dev/audit/regles/images.js`. Elle trouve cinq paires de fichiers identiques au bit près sous des noms différents, dont trois qui se contredisent franchement. Détail et gravité en 6.14ter du relevé.

**Toujours un signal, jamais une faute.** L'audit ne sait pas ce qu'il y a sur une photo : deux noms peuvent décrire le même podium sans que personne ne mente, et c'est le cas de `1994-podium-ricard.jpg`. Crier à la faute sur les cas légitimes ferait ignorer les autres.

**Le champ « où » désigne une page, pas le fichier image.** C'est lui qui range l'anomalie dans le périmètre ou dehors. Pointer l'image classait le défaut hors périmètre, donc masqué par défaut, alors qu'il touche l'accueil et l'Académie. C'est la deuxième fois que ce piège se referme, après `renommages`.

### D-043, Un emplacement que JB doit remplir garde sa balise `<img>`

`live-editor.js` repère les médias par `document.querySelectorAll('img, video')`. Il ne voit que ce qui existe déjà. Retirer une balise `<img>`, même vide de contenu utile, retire donc à JB la possibilité d'y mettre une photo lui-même.

**Rappel de Yoan, 7 août** : « beaucoup de trucs doivent être repris par mon père, il doit faire un travail de recherche sur son disque dur pour trouver les bonnes photos, c'est d'ailleurs pour ça qu'on avait codé une fonction pour qu'il puisse le changer de lui-même. »

Conséquence pratique : quand une photo manque, on laisse la balise avec une image d'attente, pas un cadre vide. L'image d'attente est un SVG en `data:`, donc sans fichier à gérer et sans risque de 404.

**Corollaire pour le travail éditorial** : ne pas s'acharner sur le choix des images. C'est JB qui les fournira.

### D-040, Les droits des photos sont acquis, le sujet est clos

Décision de Yoan, 7 août : « On la garde, JB a les droits. » La photo de la 206 au Paul Ricard reste en place malgré son filigrane. Consigné pour qu'aucune session ne rouvre la question.

### D-041, Un nom de fichier image dit ce que l'image montre

Demande de Yoan le 7 août, « renommer selon le contenu réel ». Les trois noms qui mentaient ne sont plus employés : `lotus-circuit-du-luc.jpg`, `porsche-gt3-circuit-albi.jpg` et `jb-emeric-pilote.jpg` sont remplacés partout par le nom qui décrit la photo. Les fichiers restent sur le disque, orphelins, en attente d'une validation de suppression.

**Conséquence assumée** : deux cartes de `paddock/nos-voitures.html` n'ont plus de photo, la Lotus Elise Cup S et la Porsche 911 GT3 RS. Il n'existe aucune photo de ces voitures, seulement des fichiers qui portaient leur nom. Un cadre vide vaut mieux qu'une voiture qui n'est pas celle annoncée.

### D-042, Un script ne cite que des images qui existent

`track-render.js` réclamait trois fichiers absents, dont **l'image de repli**, celle que renvoie tout type d'événement non reconnu. Toute date de track-day sortant des mots-clés prévus affichait donc une image cassée. Invisible en naviguant : il faut une date du bon type, et les dates viennent de Supabase.

La branche Caterham pointait en plus sur le fichier « Lotus » qui est une Peugeot, soit trois voitures différentes pour une seule image. Les branches Caterham et Porsche sont retirées faute de photo, elles tombent dans le repli.

**La règle `images` vérifie désormais** que tout chemin `assets/images/...` cité dans du JavaScript existe. La règle `liens` ne regardait que le HTML.

### D-039, Le nombre de circuits partenaires est 5, y compris sur l'accueil

Le hero de `index.html` annonçait « 15 circuits partenaires », contredit dix lignes plus bas par sa propre barre de statistiques, « 5 circuits partenaires, Brignoles, Trets, Hyères, La Penne, Cuges », et par toutes les autres pages du site. Corrigé à 5.

---

## 7 août 2026, le CSS mort

### D-035, 856 lignes de CSS mort retirées, et l'outil qui l'a fait

Sept feuilles allégées : `palmares.css` de 53 à 40 Ko, `index.css` de 43 à 28, `paddock.css` de 46 à 24, `coaching.css` de 29 à 20, plus `academie.css`, `karting.css`, `nav.css` et les onze media queries vides.

**L'outil est versionné**, `outil-dev/nettoyer-css.js`. Sans `--ecrire` il ne touche à rien.

**Ce qu'il refuse de faire, volontairement.** Il ne retire qu'une règle de premier niveau dont **tous** les sélecteurs sont morts. Jamais une règle mixte, jamais quoi que ce soit dans un `@media`. Le but est une transformation dont l'innocuité se démontre, pas un nettoyage maximal. Ce qui survit à cette prudence, une cinquantaine de sélecteurs, reste signalé par l'audit et se traitera à la main.

### D-036, Le critère « ce sélecteur est-il vivant » n'est écrit qu'une fois

`outil-dev/audit/vocabulaire.js`. La règle d'audit et l'outil de nettoyage s'en servent tous les deux.

**Raison, et elle n'est pas théorique.** J'avais d'abord écrit le critère deux fois. Deux copies finissent par diverger, et le jour où elles divergent, l'outil supprime ce que la règle croit vivant. Le projet connaît déjà cette panne exacte : c'est pour ça que la règle `renommages` existe, elle vérifie que deux tables d'alias restent identiques.

### D-037, Une page rendue en JavaScript ne se vérifie pas au pixel

`palmares.html` a donné **trois empreintes différentes en trois exécutions sans aucune modification**. Toute comparaison d'images y est sans valeur.

La preuve utilisée à la place est déterministe : chercher chaque classe des règles retirées dans le HTML de la page et dans tous les scripts qu'elle charge. Zéro occurrence sur 51 classes, donc aucun élément ne peut les porter, donc la suppression ne peut rien changer.

**Un piège dans ma propre vérification, à retenir.** Ma première extraction des scripts s'écrivait `src="([^"?]+)"`, pour couper le `?v=21`. Couper la query dans la classe de caractères fait rater la balise entière : `palmares.js` et cinq autres fichiers n'étaient pas lus, et la vérification a répondu « aucune classe présente » sans avoir ouvert le fichier qui les contient toutes. La query se coupe **après** la capture. Corrigé aussi dans l'audit, où le même motif dormait.

---

## 7 août 2026, nettoyage et instruments

### D-033, Le bloc Challenge de `competition.css` est supprimé

52 lignes, 14 noms de classe, tous préfixés `chall-` ou nommés `.challenge`. Le Challenge JB EMERIC est mort depuis avril, D-008, et sa section HTML avait déjà disparu de la page. Le style, lui, était resté.

**La preuve, et pourquoi elle n'est pas au pixel.** `competition.css` n'est chargée que par `academie/competition.html`. Les quatorze classes ont été cherchées dans tout le HTML et tout le JavaScript vivants du site : zéro occurrence. Aucun élément ne peut porter ces classes, donc la suppression ne peut rien changer. C'est déterministe, contrairement à une comparaison d'images.

La capture en haut de page, identique en 1300, 900 et 420 pixels, ne sert que de confirmation.

### D-034, Trois façons dont une capture d'écran ment

Consigné en 6bis de `docs/03-technique.md`, après trois faux résultats d'affilée le même jour.

1. Sans `--no-proxy-server`, `localhost` part dans le proxy sortant et la page revient d'un cache.
2. À `--window-size=1300,7000`, le PNG est identique quoi qu'on change dans le CSS, y compris un `outline` magenta de six pixels.
3. Une URL avec ancre n'est pas reproductible : trois exécutions sans modification, trois empreintes différentes.

**La règle qui en sort** : avant de conclure « identique », introduire une différence visible volontaire et vérifier que l'empreinte change. Une comparaison qui ne sait pas voir une différence dira toujours « identique ». C'est la troisième fois qu'un instrument fabriqué sur le moment se révèle faux avant le site.

---

## 7 août 2026, la page où tout converge

### D-032, Le hero de la Compétition montre une machine qui existe

`academie/competition.html` s'ouvrait sur `bmw-325i-htcc.jpg`. Deux défauts cumulés : c'est la voiture que D-008 déclare morte, et le fichier ne fait que 769 pixels de large, étiré sur toute la largeur d'un hero. D'où l'image sombre et floue.

Remplacée par `peugeot-206-s16-ricard.jpg`, 2560 pixels, machine réellement proposée par la page, et déjà l'image de la porte « Vers la Compétition » du hub : le visiteur retrouve à l'arrivée ce sur quoi il a cliqué.

**Deux comptes faux corrigés au passage.** Le hero annonçait « Deux machines » et la barre de statistiques « 2 · Machines de formation », alors que la page en nomme trois : kart 125cc à boîte, 206 S16, Formule Renault. Le hero dit maintenant « Deux voies », ce qui correspond à ses deux boutons et à ses deux offres, et le compte des machines passe à trois.

---

## 7 août 2026, les vidéos et les offres mortes

### D-029, Les vidéos YouTube sont tirées au sort dans une liste

Huit intégrations YouTube étaient écrites en dur dans `academie.html`. Elles vivent maintenant dans `site-data.js`, et `assets/js/videos.js` en tire quatre au hasard à chaque chargement.

**Pourquoi le tirage.** Demande de Yoan : « d'abord on fait la structure du site et on affiche des vidéos YouTube aléatoires ». Les vidéos sont provisoires, elles seront refaites par des spécialistes du montage. Figer huit choix dans une page n'avait pas de sens.

**Rien sur téléphone.** Même règle et même seuil que `hero-video.js`, 700 pixels : huit intégrations, c'est huit connexions à un tiers pour un décor. Le script ne construit rien en dessous, donc aucune requête n'est émise, et `academie.css` masque la section pour qu'on ne voie pas un cadre vide sous son titre. Les deux sont nécessaires : masquer sans s'abstenir de construire ferait quand même payer le téléchargement. Mesuré : zéro `iframe` à 390 pixels, quatre à 1300.

**Ce que ça coûte.** Le titre des vidéos sort du HTML livré, donc un moteur de recherche ne le lit plus. Assumé pour ce bloc et pour lui seul : un titre de vidéo YouTube ne porte aucun mot-clé qu'on cherche à défendre. La règle inverse vaut toujours pour la FAQ et les avis.

**Ajouter une vidéo est désormais une ligne** dans `site-data.js`. Un conteneur peut aussi filtrer par thème, `data-videos="trajectoires"`, et limiter le nombre, `data-videos-n`.

### D-030, Une règle d'audit pour les offres mortes

D-008 déclare le Challenge JB EMERIC et la BMW 325i HTCC morts depuis avril. Rien ne le vérifiait, et trois titres de vidéos de l'Académie nommaient encore le Challenge le 7 août.

`outil-dev/audit/regles/offres-mortes.js` distingue quatre endroits, parce qu'ils ne coûtent pas la même chose : la prose lue par le visiteur est une faute, un commentaire de code est une tâche, un nom de classe aussi, un `alt` ou un nom de fichier est un signal à juger.

**Une leçon de méthode au passage.** La première version traitait `alt="BMW 325i HTCC"` comme une promesse et annonçait six fautes, dont quatre n'en étaient pas. Une photo d'archive décrite fidèlement ne vend rien. La règle retire donc toutes les valeurs d'attributs avant de juger : ce qui reste est ce que le visiteur lit vraiment.

**Une seule vraie faute trouvée dans le périmètre**, et elle comptait : la FAQ de `track.html` proposait encore la BMW 325i HTCC à la location. Retirée. **Le reste de cette liste de voitures reste à vérifier avec JB**, je ne sais pas quel matériel existe réellement aujourd'hui.

### D-031, Le miroir de l'accueil suit les classes de l'Académie

`sync-mirror.js` recopie la classe de chaque porte telle quelle depuis `academie.html`. Renommer `.porte.challenge` en `.porte.competition` sur l'Académie, le 6 août, a donc silencieusement dépouillé la troisième porte de la page d'accueil : `index.css` stylait encore l'ancien nom. Renommé à son tour, rendu vérifié.

**À retenir** : toute classe portée par un élément aspiré par le miroir existe en double, dans `academie.css` et dans `index.css`. Les renommer ensemble, toujours.

---

## 7 août 2026, les avis

### D-027, Les avis sont un composant unique, leur texte reste en HTML

Le bloc d'avis existait sur `coaching.html`, écrit entièrement en styles en ligne. Il est maintenant un composant : `.jbe-avis` dans `assets/css/theme.css`, à côté de `.jbe-faq` qui suit déjà exactement ce régime. `coaching.html` et `academie.html` s'en servent, aucune des deux ne redéfinit quoi que ce soit.

**Le texte des avis reste écrit en HTML dans chaque page**, il n'est pas injecté par JavaScript. Raison démontrée dans la fiche du 4 août sur la FAQ : un contenu rendu en JavaScript sort de ce que lit un moteur de recherche, et échappe au scan du live-editor. Or la preuve sociale est précisément ce qu'on veut faire lire.

**Ce qui manque, et qui n'est pas un problème de code.** Le site ne détient que trois avis verbatim, tous sur du track-day ou du coaching en voiture personnelle. Aucun avis de parent, alors que l'enfant est la plus grosse part de marché. TripAdvisor refuse la lecture automatisée, donc ces avis se collectent à la main. `docs/04` le disait déjà : dix avis pour 37 ans, il y a un gisement là.

### D-028, Un bloc posé entre deux points d'ancrage n'existe pas

`snap.css` déclare `scroll-snap-type: y mandatory` sur `html` et `body`. Le navigateur s'arrête alors obligatoirement sur un élément aimanté. Un bloc de premier niveau posé entre deux `snap-section` n'est jamais un point d'arrêt : il est traversé d'un coup, et sur une page dont chaque section fait la hauteur de l'écran, cela revient à ne jamais le montrer.

**Constaté le 7 août.** Le bloc d'avis ajouté à `academie.html` n'apparaissait pas. Le HTML était correct, le CSS aussi, chacun lu séparément ne montrait rien. Seule une capture l'a révélé. Remède : ranger le bloc dans `.snap-fin`, qui défile en interne.

**Consigné en règle d'audit**, `outil-dev/audit/regles/defilement.js`, parce que c'est un défaut qu'on ne trouve jamais en naviguant : la page a l'air normale, il manque juste quelque chose qu'on ne sait pas chercher.

---

## 6 août 2026, l'Académie à trois voies

### D-026, Le hub de l'Académie annonce trois voies, pas deux

`academie.html` annonçait « Deux entrées vers la course », un parcours en deux étapes et deux portes. Il en porte désormais trois : Karting enfant, Karting adulte, Vers la Compétition.

**Raison** : la page adulte et la page enfant sont séparées depuis ce chantier. Un hub qui n'en annonce que deux renvoie le parent vers une page écrite pour un adulte, ce qui est exactement le défaut qu'on venait de corriger.

**Ce qui a débloqué le chantier.** La troisième porte insère des éléments éditables au milieu de la page, ce qui décale 21 clés positionnelles sur 22, voir `docs/05` section 6.13. C'était le motif de refus. Précision de Yoan le 6 août : les 73 contenus enregistrés sont ses propres tests, pas le travail de JB. « Tu peux repartir de pages blanches si nécessaire. »

**Détail technique.** La troisième porte était déjà dessinée en CSS et jamais écrite en HTML : `.porte.adulte` existait sans emploi. La classe `.porte.challenge` devient `.porte.competition`, D-008. Et `.portes-citation-wrap .portes` imposait deux colonnes avec une spécificité (0,2,0) qui écrasait silencieusement toutes les requêtes de média : la déclaration est retirée, la grille responsive reprend la main.

### D-025, Le nommage des pages de l'Académie est symétrique

`academie/karting.html` devient `academie/karting-adulte.html`, à côté de `academie/karting-enfant.html`.

**Ce que ça annule.** La fiche de chantier avait tranché l'inverse, au motif que le renommage orphelinerait les 21 entrées Supabase préfixées `karting__`. Demande de Yoan : « Il faut renommer karting, et du coup mettre à jour les bases de données. »

**Comment le contenu est préservé sans toucher à la base.** Une table `PAGE_ALIASES` déclare `karting-adulte` comme successeur de `karting`. `live-editor.js` lit l'ancienne clé quand la nouvelle est vide, et `outil-dev/build-cache.js` fait de même au build. Les deux tables doivent rester identiques, sinon le site marche et le filet de secours tombe sans rien dire : la règle d'audit `renommages` vérifie cette égalité à chaque session.

---

## 4 août 2026, méthode de travail

### D-024, Ce qui est mesurable est mesuré, pas rédigé

Un outil d'audit versionné, `outil-dev/audit/`, calcule l'état du site. Il est lancé automatiquement au démarrage de chaque session par un hook déclaré dans `.claude/settings.json`. Sans dépendance, 770 millisecondes.

**Le problème qu'il résout, constaté par Yoan** : « tellement de tokens dépensés pour vérifier des trucs déjà vérifiés dans d'autres sessions, c'est pas efficace ».

`docs/05-etat-des-lieux.md` était un relevé écrit à la main. Un document périme dès qu'on ferme la session, donc chaque session recommençait l'archéologie. Deux de ses affirmations se sont révélées fausses le 4 août.

**La cause profonde, plus gênante.** À chaque vérification, un script jetable était fabriqué sur le moment. Sur la seule journée du 4 août, quatre erreurs sont venues de l'instrument et non du site : un `grep` incluant `old/` a produit une fausse alerte sur les canoniques, un banc d'essai oubliant un conteneur a fait croire que des titres étaient invisibles, trois captures ont été prises serveur éteint, et un drapeau avalé comme chemin a fait annoncer « identique au pixel » sur un fichier non modifié.

Un outil relu une fois vaut mieux qu'un script réécrit vingt fois.

**Partage des rôles.** L'outil mesure, il ne juge pas. Trois niveaux : `FAUTE` contredit une décision actée ou casse quelque chose, `tache` est sans conséquence visible, `signal` demande un avis humain. Le jugement reste dans ce journal et dans les fiches de chantier.

**Ce qu'il ne saura jamais faire** : rendre une page. Aucune règle ne dira qu'un filet est invisible sur fond sombre ou qu'un contraste est insuffisant. Ces questions demandent un navigateur et restent à la charge du rôle design.

**Validation à sa première exécution** : il s'est signalé lui-même quatre fois, la règle des tirets contenant le caractère qu'elle traque. Ces faux positifs sont corrigés et documentés dans `outil-dev/audit/LISEZMOI.md`, section « quatre pièges ». Il a aussi trouvé un vrai défaut inconnu : sur `admin/legal/contact.html`, `sync-mirror.js` était chargé avant `routes.js`, donc lisait un objet vide et retombait sur ses URLs de secours.

---

## 4 août 2026, suite de D-020

### D-023, La colonne Contact du pied de page ne porte pas de géographie

La ligne « Région · Provence · Alpes · Côte d'Azur » est supprimée de `footer.js`. Décision arbitrée par le rôle éditorial, sur délégation de Yoan.

Elle avait été conservée lors de D-020 au motif qu'un bloc de coordonnées dit « où il est basé ». **L'argument ne tenait pas** : le libellé « Région » annonce un périmètre, et le bloc ne contient aucune adresse dont cette ligne serait le complément. Elle répondait donc seule à la question « il travaille où », et se lisait comme une zone d'intervention.

Le critère de D-020 départage : une région ne subsiste que si elle répond à une question du lecteur. La FAQ de `coaching.html` répond à « le coaching se fait sur quel circuit ? ». Un pied de page n'interroge rien, il étiquette, et celui-ci est répété sur 18 pages.

**Aucune mention de déplacement ne la remplace.** Écrire « France et Europe » serait une promesse commerciale sur le national, or ce point attend la discussion prévue par la fiche `2026-08-04-evenements-nationaux.md`. L'adresse légale reste dans `admin/legal/mentions-legales.html`, où le droit l'exige, donc la conformité est préservée.

Restent Email, Téléphone et le formulaire de contact, soit trois façons de joindre JB.

**Complément.** Les accroches de marque de `admin/legal/contact.html` et `admin/signup.html` portaient encore « École de Pilotage PACA », alors que leurs trois pages sœurs avaient été corrigées. Alignées.

**Encore présent, hors périmètre de travail** : le corps de `track.html` (6 occurrences), `paddock/nos-voitures.html` (4), et la FAQ de `coaching.html` (1, conservée volontairement).

---

## 4 août 2026, portée réelle de `routes.js`

### D-021, Deux régimes de liens, selon qui les écrit

`routes.js` se déclarait « source unique de vérité pour toutes les URLs du site ». La promesse était intenable : un lien écrit dans une page HTML ne peut pas consulter un objet JavaScript. La règle devient explicite.

| Qui écrit le lien | Ce qu'il utilise |
|---|---|
| Du JavaScript (`nav.js`, `footer.js`, `sync-mirror.js`) | **Obligatoirement `ROUTES`** |
| Une page HTML | Le chemin absolu final, jamais un ancien chemin rattrapé par `_redirects` |

**Pourquoi ne pas tout faire passer par le JS** : un lien statique reste suivi par un moteur de recherche même si le script ne s'exécute pas. Confier la navigation entière à `routes.js` fragiliserait le référencement pour un gain de cohérence illusoire.

**Ce que le contrôle a trouvé.** Sept liens de réseaux sociaux étaient écrits en dur dans `nav.js` et `footer.js` alors que `ROUTES` les déclarait. `nav.js` faisait les deux dans le même fichier : `ROUTES` pour la barre du haut, URLs en dur pour le menu mobile. Une seule modification d'URL et les deux menus divergeaient sans que rien ne le signale.

### D-022, La page courante s'identifie par son chemin, pas par son nom de fichier

`ROUTES.matchCurrent` comparait le seul nom de fichier. Deux pages homonymes dans des dossiers différents auraient partagé la même clé, et un chemin en `/dossier/` renvoyait à tort la clé `index`. La comparaison porte désormais sur le chemin complet, avec repli sur le nom de fichier seulement si le chemin exact échoue.

**Même famille de défaut que 2.2 du relevé** : le live-editor dérivait lui aussi son identifiant du seul nom de fichier. Quand une convention est fausse, elle est rarement fausse à un seul endroit.

---

## 4 août 2026, positionnement géographique

### D-020, La géographie s'exprime par les circuits, jamais par une région

« PACA » disparaît des métadonnées et du pied de page. Les circuits sont nommés à la place, y compris les étrangers. Une région ne subsiste que là où elle répond à une question du lecteur.

**Origine de la mention, précisée par Yoan** : elle est héritée du site d'origine de son père. Elle n'a jamais décrit le périmètre réel de l'activité. L'ancien site annonce lui-même onze circuits, dont Barcelone, Spa et Monza.

**Ce que dit le palmarès du site.** Pau est le circuit le plus cité de tout le dépôt, devant Paul Ricard. Nogaro, Dijon, Spa, Magny-Cours et Val de Vienne dépassent chacun tous les circuits régionaux hors Paul Ricard. Le site se contredisait : la page palmarès affirmait une carrière nationale et internationale pendant que les balises annonçaient une école régionale, et c'est la partie fausse qui était en vitrine. Comptage détaillé dans `docs/04`.

**Le lien avec D-009, qui est le vrai argument.** La disparition du parc a été actée comme une contrainte. C'est aussi ce qui libère la géographie. Une école qui possède dix-huit voitures est clouée au rayon d'action d'un camion, avec le transport, l'assurance et l'immobilisation que cela suppose. Un homme qui vend sa méthode prend un train. **L'absence de matériel, qui se lit comme une perte, est ce qui rend le national possible sans investissement.** C'est un argument commercial, pas seulement un constat.

**Nuance posée par Yoan** : « naturellement y aura plus en PACA car il vit là ». La concentration régionale reste vraie dans les faits. Elle est une conséquence pratique, pas une promesse, et elle ne s'écrit pas.

**Non tranché ici** : les événements à l'échelle nationale, que JB pratique déjà ponctuellement. C'est une question d'offre et non de balisage. Fiche de cadrage dans `docs/chantiers/2026-08-04-evenements-nationaux.md`, à discuter avant toute ligne de code.

**Appliqué** : métadonnées de `index.html`, `coaching.html`, `track.html`, `admin/legal/contact.html`, corps de `coaching.html` et `paddock.html`, pied de page des 18 pages via `footer.js`, et l'exemple de saisie du live-editor qui enseignait « circuit PACA » à JB. Conservé : le champ `region` des circuits dans `admin.js`, qui est une donnée structurée et non de la rédaction.

---

## 4 août 2026, correction de `track-render.js`

### D-018, Pas de handler écrit dans une chaîne HTML

Quand du HTML est construit en JavaScript, les valeurs dynamiques passent par des attributs `data-`, échappés, et le comportement est branché après injection. Jamais par un `onclick` assemblé dans la chaîne.

**Raison** : un `onclick` en chaîne impose trois niveaux de quotes imbriqués, guillemets de l'attribut, quotes de l'appel, quotes de la chaîne JS. C'est ce qui avait cassé `track-render.js`. Et même une fois la syntaxe rétablie, la moindre apostrophe dans une donnée venue de Supabase aurait recassé le bouton en silence. `circuits.nom` vaut par exemple « Circuit d'Hyères ».

**Portée** : règle générale, pas un correctif ponctuel. Elle vaut pour tout rendu dynamique du site.

### D-019, Un bloc immédiatement invoqué commence par un point-virgule

Tout `(function(){})()` ou `(async function(){})()` s'écrit `;(function(){})()`.

**Raison** : sans séparateur, JavaScript rattache le bloc à l'expression précédente et lit un appel de fonction sur son résultat. Le fichier appliquait déjà la règle à un endroit sur quatre, ce qui a suffi à masquer le problème.

---

## 4 août 2026, application de D-007 au site

### D-017, Le tiret décoratif d'intertitre appartient au CSS

Les quatre kickers qui commençaient par un tiret écrit en dur ont perdu ce caractère. Le trait est désormais dessiné par une règle `::before`.

**Constat qui a motivé la décision** : trois des quatre kickers (`fmt-kicker`, `pc-kicker`, `nv-kicker`) portaient **déjà** un `::before` et un `::after` traçant un trait de chaque côté. Le tiret du HTML faisait donc doublon avec un trait déjà présent, sur toute la durée de vie de la page. Seul `dc-kicker` avait un vrai rôle visuel, il a reçu sa règle CSS.

**Portée générale** : ce qui relève du dessin se code en CSS, jamais en caractère dans le HTML. Un caractère décoratif est lu par les lecteurs d'écran et survit aux copier-coller.

### D-016, Une valeur vide s'écrit en points de suspension

Les 43 emplacements qui affichaient un tiret en attendant leurs données (compteurs du dashboard, pastilles, cellules sans valeur) affichent `…`.

**Raison, mot de Yoan** : un tiret « peut se lire comme zéro ou aucun », ce qui est faux quand la donnée n'est pas encore chargée.

**Réserve à lever** : la distinction n'a pas été faite entre l'attente de chargement et la donnée réellement absente. `duree: '…'` du sponsor Leroy Merlin dans `site-data.js` relève du second cas. À revoir si l'ambiguïté gêne.

### D-015, Conventions de remplacement du tiret cadratin

D-007 interdit le caractère depuis avril. Il n'avait jamais été appliqué aux fichiers : le dépôt en comptait **517**. Conventions retenues, arbitrées par le rôle éditorial.

| Contexte | Remplacement |
|---|---|
| Métadonnées (`title`, `og:`, `twitter:`) | Point médian, séparateur unique |
| Apposition ou rectification | Virgule |
| Deux segments autonomes | Point |
| Le second segment explicite le premier | Deux points |
| Libellés coordonnés de même rang | Point médian |
| Attributs `alt`, légendes d'images | Virgule, jamais le point médian |
| Incise encadrée par deux tirets | Parenthèses |
| Commentaires de code | Deux points, ou virgule si la ligne en portait déjà un |

**Pourquoi le point médian dans les métadonnées** : le site l'employait déjà dans huit titres, parfois dans le même titre qu'un cadratin. Il occupe moins de place dans le budget d'affichage d'un résultat de recherche.

**Pourquoi la virgule seule dans les `alt`** : un lecteur d'écran rend une virgule par une pause et le point médian par un mot.

**Hors de portée d'une modification de fichier** : le contenu saisi par JB dans le live-editor, stocké dans la table `site_content`. Un cadratin subsiste dans le cache de `academie/karting.html` à ce titre. La base n'a pas été traitée.

---

## 1er août 2026, remise à plat complète

### D-014, Numérotation par niveaux pour parler du projet

Niveau 0 le projet, niveaux 1 à n les pages maîtresses avec cahier des charges propre, sous-niveaux qui héritent de leur parent.

**Les numéros ne figurent jamais dans un nom de fichier, une URL ou un menu.** Ils servent uniquement à la conversation.

**Raison, formulée par Yoan** : une seule façon de ranger, valable pour la documentation, le menu du site et l'arborescence des dossiers.

### D-013, Ressources transversales à source unique

Certains contenus sont consommés par plusieurs branches de l'arbre, le palmarès en premier. Règle : **une seule source de vérité, tous les autres emplacements n'en sont que des vues**, via `sync-mirror.js`.

**Raison** : le jour où le palmarès existe en trois exemplaires indépendants, les trois divergent. C'est la cause des conflits permanents que Yoan veut éliminer.

### D-012, Statut honnête sur chaque page

Chaque page porte une mention : *défini*, *en chantier*, ou *non défini*.

**Raison** : une documentation qui dit « je ne sais pas » est utilisable, une qui prétend savoir ne l'est pas. Empêche de bâtir sur du spéculatif.

### D-011, Aucune création sans accord explicite

Aucune page, aucune entrée de menu, aucune section n'est créée sans l'accord de Yoan.

**Raison, constat de Yoan** : « Beaucoup de sous-pages de menu n'ont jamais vraiment été travaillées, parfois même créées sans mon autorisation. » C'est une cause directe du désordre actuel.

### D-010, Le référencement local vise les circuits

Pas le domicile de l'entreprise.

**Raison, précision de Yoan** : « L'adresse n'a pas vraiment d'importance, rien ne se fait sur place. » Les clients cherchent un circuit, pas une ville. Cette décision annule une analyse antérieure de Claude qui plaçait la correction d'adresse en priorité haute.

### D-009, Le site vend un homme, plus un parc

Positionnement central du projet.

**Raison** : l'entreprise a fait faillite vers 2014 et n'a presque plus de matériel. JB ne veut plus assumer entretien, préparation, assurance, réparation ni transport. Ce qui reste et qui vaut, ce sont 35 ans d'expérience.

**Conséquence** : ce n'est pas une refonte visuelle, c'est un changement d'argument commercial qui touche chaque page.

### D-008, Le Challenge JB EMERIC est mort

Supprimé du site et de tout le vocabulaire. La dotation BMW 325i HTCC également.

**Reste à traiter** : la page `jbemeric.com/challenge-jb-emeric/` est toujours en ligne et indexée. `challenge.css`, 24 Ko, est orphelin dans le dépôt.

### D-007, Deux interdits d'écriture absolus

Le tiret cadratin `—` et le ton IA. Valables partout, site comme conversation.

**Raison, mot de Yoan** : « "—" ça c'est strictement interdit. Je déteste ça » et « Pas de ton IA ça m'insupporte ». Le reste de l'écriture est libre.

### D-006, Correctifs du serveur local

`dev-server.js` lit désormais `_redirects`, et `/save-html` accepte un chemin complet.

**Raison** : les liens relatifs vers d'anciens chemins tombaient en 404 en local alors qu'ils fonctionnent en production. Une partie des « vieux bugs » traqués par le passé n'existait donc qu'en local. La sauvegarde du live-editor échouait sur 13 pages sur 18.

**Vérifié** : 7 redirections suivies jusqu'au 200, 5 URLs directes sans régression, écriture en sous-dossier confirmée, 2 tentatives de traversée de répertoire refusées.

### D-005, `CLAUDE.md` remonte à la racine

**Raison, cause racine de la perte de contexte** : le fichier vivait dans `claude/`, emplacement que Claude Code ne lit jamais. La vision et les règles n'étaient donc jamais chargées. Le document était bon, il était invisible.

### D-004, Quatre agents spécialisés, dont un en lecture seule

`jbe-design`, `jbe-editorial`, `jbe-technique`, et `jbe-coherence` sans outil d'écriture.

**Raison** : un rôle transversal doté du droit d'écriture piétinerait le travail des rôles spécialisés. Il diagnostique, la conversation principale distribue les corrections.

**Pas d'agent chef de projet** : chaque agent démarre sans historique. Un agent qui en pilote d'autres ajoute un relais, et chaque relais perd de l'information.

### D-003, Le MEMOIRE d'avril est archivé, pas rangé

`claude/MEMOIRE.md` devient `old/MEMOIRE-avril-2026.md`. Sa stratégie commerciale est fausse.

**Raison** : le ranger proprement aurait produit une documentation impeccable et fausse, pire que pas de documentation, parce qu'on lui aurait fait confiance. Preuves de son obsolescence : `pages.css` décrit comme pilier de l'architecture CSS et chargé par zéro page, arborescence périmée, page « Stages » présentée comme existante alors que c'est une ancre.

### D-002, Le plugin superpowers est désactivé

Passé à `false` dans `~/.claude/settings.json`. Cache conservé, réactivation possible.

**Raison** : procédures conçues pour du développement logiciel en équipe, sans objet sur un site statique travaillé en solo. Bloc de consignes injecté à chaque session dans tous les projets. Ce qui est utile a été réécrit en quatre règles dans `CLAUDE.md`, en français.

**Cohérence** : prolonge la décision d'avril sur la GStack, écartée pour la même raison.

### D-001, Gouvernance révisée

Travail en local, modifications et commits sur branche autorisés. **Jamais de push, jamais de déploiement.**

**Raison** : l'ancienne règle, livraison exclusive par zip, ne correspondait plus à la pratique réelle. Chaque push déclenche un build Netlify, le palier gratuit est de 300 minutes par mois, un push quotidien reste loin de la limite. Contrainte de Yoan : le projet doit coûter zéro euro.

---

## Avant août 2026

Les décisions antérieures figurent dans `old/MEMOIRE-avril-2026.md`, section 8. **Elles portent sur une entreprise qui n'existe plus sous cette forme.** À consulter comme archive, pas comme référence.
