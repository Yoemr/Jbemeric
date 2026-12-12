# Migration vers jbemeric.com

29 novembre 2026. Demande de Yoan : « on prend tout ce qui marche de notre site, ce qui ne marche pas encore on redirige vers l'ancien WordPress. Ça nous donnera une liste de chantiers. »

**Statut** : cadrage. Validé par Yoan sur le principe, l'adresse `ancien.jbemeric.com` et l'ordre des opérations. Menu validé et codé (section 5, D-223).

## 1. Ce que le visiteur verra

`www.jbemeric.com` affiche le nouveau site. Tout ancien lien (Google, favori, réseau social, carte cadeau) mène soit à la nouvelle page, soit à la même page de l'ancien WordPress, servi depuis `ancien.jbemeric.com`. Aucune page morte.

## 2. L'existant, relevé le 29 novembre

- **WordPress** : hébergé chez IONOS (adresse 212.227.225.207, Plesk, PHP 8.3). Répond sur `jbemeric.com`, `www` y renvoie. Extension SEO All in One SEO, boutique WooCommerce. Yoan est administrateur WordPress. Accès IONOS : inconnu, à vérifier.
- **Nom de domaine** : géré chez OVH (réglages Brevo du 19 novembre), compte de JB. Yoan y accède par le compte de son père, sans droits propres. Les serveurs DNS exacts restent à relever (outil bloqué dans ce bac à sable).
- **JB publie encore sur WordPress** : palmarès modifié le 18 novembre 2026, article « kart-enfant » le 27 novembre.
- **Nouveau site** : Netlify, compte yoan.emeric@gmail.com, site `jbemeric`, production sur la branche `main`. Tout le travail récent est sur la branche `claude/redesign-competition-page-pNx0Y` (aperçu n° 2).

## 3. Le principe technique

1. WordPress reste où il est, sous l'adresse `ancien.jbemeric.com` : une entrée DNS de plus, un certificat gratuit dans Plesk, et l'adresse du site changée dans les réglages de WordPress (sinon il renverrait vers jbemeric.com, donc vers Netlify, en boucle).
2. `jbemeric.com` et `www.jbemeric.com` pointent vers Netlify. Les entrées de messagerie (MX) et celles de Brevo ne bougent pas.
3. Dans `_redirects`, les anciennes adresses qui ont un équivalent partent en **301** (définitif, Google transfère le référencement) vers la nouvelle page.
4. Toutes les autres partent en **302** (temporaire) vers la même adresse sous `ancien.jbemeric.com`, par une règle finale unique : `/*  https://ancien.jbemeric.com/:splat  302`. Netlify sert d'abord les fichiers qui existent, la règle ne prend que ce que le nouveau site n'a pas. Les paramètres d'adresse (`?p=123`) suivent.
5. Une ligne 302 est un chantier. Quand la page est refaite, elle passe en 301 vers la nouvelle page.

## 4. La table des adresses, donc la liste des chantiers

### Repris par le nouveau site (301)

| Ancienne adresse | Nouvelle page | À faire avant la bascule |
|---|---|---|
| `/` | `/` | |
| `/palmares/` | `/paddock/palmares.html` | **reprendre les ajouts WordPress du 18 novembre** |
| `/contact/` | `/admin/legal/contact.html` | |
| `/mentions-legales/` | `/admin/legal/mentions-legales.html` | |
| `/nos-voitures/karting-enfant/` | `/academie/karting-enfant.html` | |

Nouvelles pages sans ancêtre : Académie, karting adulte, entreprises, colonies, confidentialité.

### Laissés à WordPress (302), les chantiers

| Ancienne adresse | Sujet | Dernière modif. WP |
|---|---|---|
| `/calendrier/` | calendrier des dates | 3 nov. 2026 |
| `/blog/`, `/blog/conseils-de-pilotage/`, `/blog/le-sport-auto-pour-tous/`, 30 articles, catégories et 417 mots-clés | blog | 27 nov. 2026 |
| `/coaching-video/`, `/coaching-video-2/` | coaching vidéo | avril 2026 |
| `/nos-voitures/` et ses fiches (Porsche GT3 RS, Ferrari F8, Lotus Elise, 206 S16) | voitures (parc disparu, voir docs/00) | 2023 à 2026 |
| `/nos-videos/` | vidéos | 2023 |
| `/nos-circuits/` | circuits | 2023 |
| `/nos-partenaires-nos-amis/`, `/liens/` | partenaires | 2019, 2022 |
| `/http-www-jbememeric-livre-dor-php-le-livre-dor/…` (boutique, panier, 25 produits, commandes) | livre d'or et boutique WooCommerce | 2025 |
| `/remboursements_retours/` | conditions de la boutique | 2023 |
| `/challenge-jb-emeric/` | offre morte (D-008) | |
| `/wp-content/…`, `/wp-admin/…`, `/wp-login.php`, `/wp-json/…`, flux | fichiers et administration de WordPress | |

### Pages du nouveau site masquées

Coaching, Événements, Compétition, Paddock, Courses : leurs fichiers existent mais sont masqués. Proposition : chacune renvoie en 302 vers son équivalent WordPress (Coaching vers `/coaching-video/`, Événements vers `/calendrier/`, Paddock vers `/blog/`) tant qu'elle n'est pas finie.

## 5. Le menu, validé et fait le 29 novembre (D-223)

Deux architectures cohabitent : la nouvelle (Académie, Groupes, Palmarès) et l'ancienne (voitures, calendrier, coaching, blog, boutique).

Le menu reste celui du nouveau site. Une entrée dont la page est masquée peut recevoir une adresse de l'ancien site dans `routes.js` ; elle réapparaît alors dans le menu, marquée d'une petite flèche ↗, et mène à WordPress. Quand la page neuve est prête, on retire l'adresse ancienne et l'entrée mène à la nouvelle page. Un seul endroit à changer par chantier, `routes.js`.

Aucune entrée n'est ajoutée sans accord de Yoan.

## 6. L'ordre des opérations

1. Fusionner la branche de travail dans `main`, vérifier `jbemeric.netlify.app`. Relevé du 29 novembre : `main` n'a qu'un commit absent de la branche, l'envoi du logo du 12 novembre, déjà présent dans la branche à l'octet près sous `assets/images/LOGO/logo-jb-emeric-2015-bandeau-jaune.png`. **Fait le 29 novembre à 23 h 15** : fusion sans le doublon (accord de Yoan), `main` égale la branche, `jbemeric.netlify.app` sert le nouveau site, redirections vérifiées en production.
2. Reprendre sur le nouveau site les ajouts WordPress des pages reprises. Comparaison du 29 novembre : contact, mentions légales et karting enfant n'ont pas bougé depuis juin 2026 ou avant. Le palmarès (modifié le 18 novembre) a les mêmes années et les mêmes résultats de 1986 à 2025 des deux côtés. Deux écarts, à trancher par Yoan ou JB :
   - une photo ajoutée sur WordPress en novembre 2026, `wp-content/uploads/2026/11/PAU-GRILLE-DE-DEPART-JPG-LEGER.jpg` (grille de départ à Pau), absente du nouveau site ;
   - l'année 2026 : WordPress dit « Recherche de budget, avec coaching en karting et voiture personnelle, ou sur notre Peugeot 206 S 16 préparée course » ; le nouveau site (`site-data.js`) annonce un « calendrier international actif » avec des dates Interséries 2026 (Brands Hatch, Zandvoort, Mugello), à vérifier.
3. Créer `ancien.jbemeric.com` (DNS OVH, certificat Plesk), vérifier qu'il sert WordPress.
4. Écrire la table de redirections, éprouver chaque ligne sur un aperçu Netlify. **Fait le 29 novembre** dans `_redirects` (section « L'ancien site WordPress ») : 301 pour les quatre pages reprises, puis la règle finale `/*` en 302 vers `https://jbemeric.com/:splat`, à changer en `https://ancien.jbemeric.com/:splat` à la bascule. Le serveur local (`dev-server.js`) applique maintenant `:splat`, la barre finale et l'exception `/.netlify/` comme Netlify.
5. Changer l'adresse de WordPress en `ancien.jbemeric.com`, puis aussitôt pointer `jbemeric.com` et `www` vers Netlify. Ces deux gestes vont ensemble, au même moment, JB prévenu.
6. Après la bascule : adresses canoniques et plan du site du nouveau site en `www.jbemeric.com`, adresses autorisées chez Supabase et PayPal, Search Console. Google Cloud, projet `jb-emeric-site`, page Branding de l'écran de consentement : page d'accueil et règles de confidentialité passent de `jbemeric.netlify.app` à `www.jbemeric.com` (même chemin `/admin/legal/confidentialite.html`), domaine autorisé `jbemeric.com`. Le jeton des avis n'en dépend pas.

## 8. La zone DNS, relevée le 30 novembre 2026

Relevé fait par Yoan dans l'espace client OVH. Compte `ej93172-ovh`, au nom de JB (organisation Promotion Sport Auto) ; Yoan y a son utilisateur `ej93172-ovh/YOEMRHOT`, groupe ADMIN. Le compte porte aussi `jbemeric.fr`. Renouvellement de `jbemeric.com` en octobre 2027. Serveurs DNS : `dns13.ovh.net`, `ns13.ovh.net`.

**La messagerie est sur le serveur IONOS, pas chez OVH.** OVH n'a aucune boîte (offre « redirect »). Les boîtes `@jbemeric.com` vivent sur le serveur Plesk 212.227.225.207 : `MX 1 serveur.jbemeric.com` et `MX 10 jbemeric.com`. Les noms `mail`, `webmail`, `smtp`, `imap`, `pop` et `ftp` sont des CNAME vers `jbemeric.com`.

**Conséquence** : pointer `jbemeric.com` vers Netlify sans autre geste enverrait le MX 10 et ces six noms chez Netlify, qui n'a pas de messagerie. Les logiciels de courrier réglés sur `mail.jbemeric.com` ou `imap.jbemeric.com` cesseraient de fonctionner.

**Les gestes DNS de la bascule, dans cet ordre :**

1. Avant la bascule, sans effet visible : `MX 10` vers `serveur.jbemeric.com` ; CNAME `mail`, `webmail`, `smtp`, `imap`, `pop`, `ftp` vers `serveur.jbemeric.com` ; ajouter `ancien.jbemeric.com A 212.227.225.207`. Attendre une heure (TTL 3600). Vérifier que le courrier arrive et part.
2. Le jour de la bascule : `jbemeric.com A` vers l'adresse de Netlify (indiquée par Netlify au moment d'ajouter le domaine), `www.jbemeric.com` en CNAME vers `jbemeric.netlify.app`. Supprimer les deux entrées A en double.
3. Ne pas toucher : `MX 1`, `serveur.jbemeric.com`, les entrées Brevo (`brevo1`, `brevo2`, `brevo-code`, `_dmarc`, `news` délégué), `mail._domainkey`.
4. Le SPF `v=spf1 a mx ptr ip4:94.143.19.54 ~all` : son `a` désignera Netlify après la bascule, sans conséquence puisque le serveur de courrier reste couvert par `mx` (`serveur.jbemeric.com`). À revoir avec Brevo, qui n'y figure pas.

**À nettoyer, sans urgence** : deux MX au nom mal saisi (`jbemeric.com.jbemeric.com`), les entrées `autoconfig`, `autodiscover` et les SRV qui pointent vers OVH sans boîte derrière, les TXT `1|www.jbemeric.com` et `3|welcome` (restes de la redirection et de la page d'accueil OVH).

**Risque à garder en tête** : résilier un jour l'hébergement IONOS coupe aussi la messagerie. Déménager les boîtes avant, si cela arrive.

## 7. À fournir

- Accès au serveur 212.227.225.207 : le 1er décembre 2026, l'informaticien de JB a transmis l'accès administrateur total (root) par WhatsApp. **Le mot de passe n'est écrit nulle part dans le dépôt.** Serveur administré par cet informaticien, interface Plesk. À demander : un compte Plesk au nom de Yoan, et le changement du mot de passe root une fois la migration finie (il a circulé en clair). Reste à savoir qui paie le serveur chez IONOS.
- ~~Yoan : un accès OVH à son nom~~ : fait, `ej93172-ovh/YOEMRHOT` (30 novembre).
- JB : prévenu qu'après la bascule il publie sur `ancien.jbemeric.com/wp-admin`.

## 9. Après la migration : sortir du serveur IONOS (chantier à part, sans urgence)

Question de Yoan, 1er décembre : « si on se met sur Plesk, on n'aura plus besoin de l'informaticien ? » Pour la migration, oui. Pour la durée, non : tant que le serveur existe, il faut l'entretenir (mises à jour de sécurité, licence Plesk, pannes). Après la bascule, il ne porte plus que l'ancien WordPress et les mails. Les mails peuvent partir vers un service géré (OVH ou Google Workspace, quelques euros par boîte et par mois), le WordPress s'éteindre à mesure que ses pages sont refaites. Sans serveur, plus d'entretien ni d'informaticien.

## 10. Contrôles après la bascule (liste du 3 décembre 2026)

1. Fiche Google Business : le champ Site web vaut `https://jbemeric.com/`. Rien à changer ; vérifier que le lien ouvre le nouveau site.
2. Liens des réseaux (YouTube, Instagram, TikTok) vers `jbemeric.com`. L'adresse profonde de TikTok, `/coaching-en-pilotage-automobile`, existe sur WordPress (200, testé le 3 décembre) et passe par la règle finale de `_redirects` : vérifier après la bascule qu'elle ouvre `ancien.jbemeric.com/coaching-en-pilotage-automobile/`.
3. Google Auth Platform, Branding : page d'accueil, confidentialité et domaine autorisé de `jbemeric.netlify.app` vers `www.jbemeric.com` (voir l'étape 6).
4. Avis Google : filtre karting gardé sur l'Académie et l'accueil (décision du 3 décembre).
5. Netlify se déclare **le jour même** et pas avant : un domaine principal déclaré fait rediriger `jbemeric.netlify.app` vers lui, qui serait encore le WordPress.
6. Certificat de la messagerie dans Plesk : s'il est le certificat Let's Encrypt de `jbemeric.com`, son renouvellement échouera après la bascule (le domaine ne pointe plus sur le serveur). À vérifier dans le relevé Plesk, et à remplacer par un certificat pour `serveur.jbemeric.com` ou `mail.jbemeric.com`.

## 11. Étape 1 faite et relevé du serveur, 3 décembre 2026

**DNS (OVH, série 2096264261)** : MX 10 et les CNAME `mail`, `webmail`, `smtp`, `imap`, `pop`, `ftp` pointent sur `serveur.jbemeric.com` ; `ancien.jbemeric.com A 212.227.225.207` ajouté. Rien supprimé. La zone d'avant (série 2096245530) est sauvegardée dans le rapport de Claude Bureau du 3 décembre.

**Serveur (Plesk, lecture seule)** : Plesk Obsidian 18.0.82 Web Host, Ubuntu 22.04, nom `serveur.jbemeric.com`, 18 mises à jour système en attente. Abonnement `jbemeric.com` (racine `httpdocs`, PHP 8.3), alias désactivé `pilotage-pas-cher.com`. WordPress géré par WP Toolkit, plus une copie `/staging` en panne. Sauvegardes quotidiennes (dernière le 3 décembre), emplacement non relevé : si elles sont sur le même disque, une panne les emporte avec le reste.

**Messagerie : 5 boîtes** `jbemeric@`, `jessica@`, `marie@` (2,57 Go), `cecilia@`, `postmaster@`, sans redirection. **44 messages différés** dans la file d'envoi, cause inconnue.

**Certificat** : un seul certificat Let's Encrypt pour `jbemeric.com`, `www` et `webmail`, qui protège aussi IMAP, POP et SMTP. Fin le 7 février 2027. Après la bascule, son renouvellement échouera (jbemeric.com et www pointeront sur Netlify).

**Avant la bascule, à faire :**
1. Les logiciels de courrier (téléphones, ordinateurs) de chaque boîte : serveur entrant et sortant sur `mail.jbemeric.com`, jamais `jbemeric.com`. Sinon ils cessent de fonctionner le soir de la bascule.
2. Avec l'informaticien : un certificat pour la messagerie qui ne dépende plus de `jbemeric.com` (`mail`, `webmail`, `serveur`), avant janvier 2027 ; la cause des 44 messages différés ; l'emplacement des sauvegardes ; les 18 mises à jour.
3. `ancien.jbemeric.com` dans Plesk : alias de l'abonnement `jbemeric.com` (même WordPress), avec son certificat. Geste à confirmer avec l'informaticien, le certificat actuel étant partagé avec la messagerie.

## 12. Relevé du serveur, suite (3 décembre 2026)

- **Les 44 mails différés** sont un seul envoi groupé de JB, « Karting enfants – Nouvelles », du 1er décembre, à 44 parents (41 chez Orange et Wanadoo). Orange freine (code 421, trop de connexions), MessageLabs refuse le serveur, deux serveurs ne répondent pas. Les envois groupés doivent passer par Brevo, déjà authentifié sur le domaine.
- **Les sauvegardes** sont sur le serveur lui-même (`/var/lib/psa/dumps`), sans copie ailleurs, alerte d'échec désactivée (adresse de l'informaticien, Darius Computer). Proposé : alerte vers Yoan, et une copie mensuelle de la sauvegarde complète sur le Google Drive de Yoan. Les extensions payantes (4 à 14 $ par mois) ne valent pas la peine, le serveur étant appelé à disparaître (section 9).
- **Les 18 mises à jour** (openssl, PHP interne de Plesk, SASL, rsyslog, nghttp2) ne demandent pas de redémarrage. Feu vert donné le 3 décembre.
- Disque : 232 Go, 160 Go libres. Serveur en marche depuis 436 jours.

**3 décembre 2026, 04 h UTC** : les 18 mises à jour sont appliquées (aucun redémarrage demandé, jbemeric.com et webmail vérifiés après). Alerte d'échec de sauvegarde vers yoan.emeric@gmail.com. Mail envoyé à JB : sa lettre « Karting enfants » bloquée par Orange (passer par Brevo), et la question des boîtes à garder (cecilia@, marie@, jessica@).

## 13. Finir la migration, plan du 3 décembre 2026

Yoan, 3 décembre : « je veux qu'on en finisse avec la migration », et réunir le site avec GymBro sur son compte Netlify payant.

**Deux comptes Netlify.** Le site est dans l'équipe `JBemeric` (compte yoan.emeric@gmail.com, offre gratuite, 300 crédits). GymBro est dans l'équipe `Yoemr's team` (compte yoemr@hotmail.fr, connexion GitHub, offre Personal à 9 $ par mois, 1 000 crédits). Le connecteur Netlify de Claude voit le second compte seulement.

**Ordre retenu :**
1. **Déménager le site dans l'équipe payante, avant la bascule.** Le domaine ne se déclare qu'une fois, dans l'équipe définitive. Nouveau projet importé du dépôt GitHub `Yoemr/Jbemeric` (branche `main`), variables d'environnement reprises (les valeurs secrètes ne se relisent pas dans Netlify : Yoan les recolle depuis leur source). L'ancien projet reste en place jusqu'après la bascule, comme secours.
2. **`ancien.jbemeric.com` dans Plesk** : alias de l'abonnement `jbemeric.com`, web seulement, sans zone DNS ni mail ; certificat Let's Encrypt réémis avec le nom en plus, les noms actuels gardés (la messagerie s'en sert).
3. **Le code de la bascule est prêt** sur la branche `bascule-jbemeric-com` (commit `53fb5fc`) : canonicals, og, sitemap et robots en `https://www.jbemeric.com` ; `ROUTES.ANCIEN_SITE` et la règle finale de `_redirects` vers `https://ancien.jbemeric.com` ; adresse des emails de réservation (`_emails.js`), qui pointait sur un vieil aperçu `deploy-preview-2--jbemeric.netlify.app`. Audit sans faute (contrôle négatif fait sur la canonique), parcours tous verts, base Supabase sans adresse `netlify.app`.
4. **Jour J, d'un seul tenant** (JB prévenu) : WordPress passe en `ancien.jbemeric.com` (WP Toolkit) ; domaine `jbemeric.com` déclaré dans le nouveau projet Netlify ; OVH : `jbemeric.com A` et `www CNAME` vers Netlify ; fusion de `bascule-jbemeric-com` dans `main` (une mise en ligne) ; Plesk : certificat de la messagerie réémis sans `jbemeric.com` ni `www` (`ancien`, `mail`, `webmail`) ; contrôles de la section 10 ; Supabase (Site URL et adresses de retour) et Google Branding en `www.jbemeric.com`.

Risque accepté : un téléphone réglé sur le serveur `jbemeric.com` au lieu de `mail.jbemeric.com` cesse de relever le courrier le soir de la bascule. Correction : changer le nom du serveur dans le téléphone.

**3 décembre, 15 h (Brisbane)** : `ancien.jbemeric.com` en service (alias Plesk sans redirection 301, `www.ancien` ajouté chez OVH pour le certificat ; certificat réémis jusqu'au 3 mars 2027, messagerie toujours couverte). Nouveau projet Netlify `jbemeric-site` (Project ID `4f428dea-b5b2-4cd0-b85d-30ab013c13af`) dans l'équipe payante, branché sur `Yoemr/Jbemeric` `main`. **Piège** : l'équipe protège par défaut tous ses projets par une connexion Netlify (« SSO team login », réglé sur tous les déploiements), ce qui aurait fermé le site public après la bascule ; ramené aux seuls déploiements hors production, comme GymBro. Variables d'environnement à recopier avant la bascule.

## 14. Bascule faite, 3 décembre 2026 (vers 16 h 45, Brisbane)

- **WordPress** : `wp-config.php` fixait `WP_HOME` et `WP_SITEURL` à `https://jbemeric.com`, ce qui rendait Réglages > Général sans effet. Changés par WP-CLI (WP Toolkit) en `https://ancien.jbemeric.com`, options `home` et `siteurl` aussi, cache vidé. Le compte WordPress de Yoan n'est pas administrateur.
- **DNS OVH** (série 2096279546) : `@ A 75.2.60.5` (les deux A vers 212.227.225.207 retirés), `www` : deux A et le TXT `3|welcome` retirés, `CNAME jbemeric-site.netlify.app`. Le reste inchangé.
- **Netlify** : domaine principal `jbemeric.com`, `www` redirige. Code de la bascule fusionné dans `main` (`6fe7ccd`).
- **Contrôles faits d'ici** : `jbemeric.com` servi par Netlify ; `/palmares` en 301 vers la page neuve ; `/coaching-en-pilotage-automobile/` en 302 vers `ancien.jbemeric.com` ; `ancien.jbemeric.com` en 200 avec certificat valide ; avis Google actifs (4,7, 38 avis) et paiement configuré avec les nouvelles clés. Certificat Netlify de `jbemeric.com` en attente d'émission au moment de la bascule.
- **Reste à faire** : `BREVO_API_KEY` (attend JB), puis une mise en ligne ; certificat Plesk réémis sans `jbemeric.com` ni `www` avant le 3 mars 2027 ; Supabase (Site URL et adresses de retour) et Google Branding en `https://jbemeric.com` ; arrêter les constructions de l'ancien projet Netlify `jbemeric` (il coûte 15 crédits à chaque push sur `main`) ; contrôles de la section 10.

**Suite, 3 décembre (16 h 55, Brisbane)** : ancien projet Netlify `jbemeric` en « Stopped builds » (rien supprimé). Supabase, Authentication > URL Configuration : Site URL passée de `http://localhost:3000` (les liens des emails d'authentification menaient donc sur localhost) à `https://jbemeric.com`, adresse de retour `https://jbemeric.com/**`. Google Branding : accueil et confidentialité en `https://jbemeric.com`, domaines autorisés `jbemeric.netlify.app` et `jbemeric.com` ; la vérification du branding n'est pas lancée (inutile, l'application ne sert qu'à lire les avis). Restent : redéploiement de `jbemeric-site` pour la clé Brevo (collée après la mise en ligne de 06 h 34 UTC), certificat Plesk sans `jbemeric.com` ni `www`.

## 15. Migration terminée, un point daté qui reste (3 décembre 2026, 17 h, Brisbane)

Clé Brevo active après la mise en ligne `7d8caa3` (le site s'est reconstruit dans `jbemeric-site`, l'ancien projet ne construit plus).

**Certificat de la messagerie** (`Lets Encrypt jbemeric.com`, fin le **3 mars 2027**) : il couvre encore `jbemeric.com` et `www`, qui pointent sur Netlify. Plesk refuse de le réémettre sans le domaine principal (2.25), et la validation HTTP de ces deux noms échoue désormais. Proposé à Yoan : ne rien faire maintenant (option C). À traiter **avant février 2027**, par l'une de ces voies :
- sortir la messagerie du serveur IONOS (section 9), ce qui rend la question caduque ;
- ou réémettre une fois par validation DNS (`_acme-challenge` dans la zone OVH), à refaire tous les trois mois ;
- ou un certificat séparé pour `mail` et `webmail` dans Plesk.

Contrôle de bon fonctionnement des mails du site : message de test par le formulaire de contact, à faire par Yoan.

## 16. Retour vers le nouveau site depuis WordPress (3 décembre 2026, 17 h 20, Brisbane)

Constat de Yoan : une fois sur WordPress, on n'en sortait plus (WordPress écrit ses liens en `ancien.jbemeric.com`), et les anciennes pages reprises s'y affichaient encore. Bloc ajouté en tête de `httpdocs/.htaccess` (sauvegarde `.htaccess.avant-redirections`), en 302 pour pouvoir corriger sans cache : sur `ancien.jbemeric.com`, `/` (sans paramètre), `/palmares/`, `/presentation-php/palmares/`, `/contact/`, `/mentions-legales/`, `/kart-enfant/`, `/nos-voitures/karting-enfant/` renvoient vers leur page sur `jbemeric.com`. Vérifié d'ici : les sept adresses redirigent, `/calendrier/`, `/blog/`, `/wp-admin/` et `/?p=483` restent à WordPress. À passer en 301 une fois validé. Chaque page neuve à venir ajoute sa ligne ici en plus de retirer sa règle 302 de `_redirects`.

## 17. Boîtes mail, 3 décembre 2026 (soir)

Décision de JB (mail du 3 décembre) : supprimer `cecilia@` et `marie@`, garder `jessica@`. Contrôles avant suppression : PayPal n'utilise pas `marie@` (adresse du compte : `jbemeric@jbemeric.com`) ; sauvegarde de la messagerie faite (1,11 Go), téléchargée sur l'ordinateur de Yoan, copie dans le Gestionnaire de sauvegardes de Plesk (3 décembre, 09:25). **Supprimées** : `cecilia@` (677 Ko), `marie@` (2,57 Go). **Restent** : `jbemeric@` (298 Mo), `jessica@` (60,6 Mo), `postmaster@` (1,06 Mo). Les mails adressés aux boîtes supprimées sont refusés (presque uniquement du spam d'après les journaux ; deux expéditeurs possiblement réels vus sur `marie@` : v8events.fr, colisgourmands.com).

Reste : JB a demandé à recevoir les mails de `marie@` ; ils sont dans la sauvegarde de Yoan.

## 18. marie@ revient en alias, 7 décembre 2026

Le contrôle du 3 décembre (« PayPal n'utilise pas marie@ ») était faux : le compte PayPal Promotion Sport Auto utilise bien `marie@jbemeric.com`, comme JB l'avait écrit. Boîte supprimée, ni JB ni Yoan ne pouvaient plus se connecter ni recevoir la réinitialisation. Choix de Yoan : `marie` devient un alias de `jbemeric@jbemeric.com` (Plesk, `mail --update jbemeric@jbemeric.com -aliases add:marie`, par l'API), sans boîte propre. La tâche PayPal de JB (n° 2) le fait se connecter avec marie@, puis fait passer l'adresse principale du compte PayPal à jbemeric@jbemeric.com. JB prévenu par mail (Gmail de Yoan, 7 décembre).

## 10 décembre 2026 : coût du serveur et clés Plesk

- JB, mail du 8 décembre : il ne paie rien pour le serveur IONOS (ancien site et boîtes mail), ni à son informaticien, qu'il n'appelle qu'en cas de panne. Pas d'économie à chercher de ce côté.
- Darius Computer n'a pas répondu au mail du 4 décembre sur les clés d'API Plesk (« For Plesk Migrator extension »). JB demande d'être tenu au courant, et qu'aucune clé ne soit supprimée sans vérifier qu'elle ne sert plus.
