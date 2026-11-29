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
6. Après la bascule : adresses canoniques et plan du site du nouveau site en `www.jbemeric.com`, adresses autorisées chez Supabase et PayPal, Search Console.

## 7. À fournir

- Yoan, par Claude Bureau : qui détient l'hébergement IONOS, les serveurs DNS réels du domaine, l'accès Plesk.
- Yoan : un accès OVH à son nom (ou la présence de JB le jour de la bascule).
- JB : prévenu qu'après la bascule il publie sur `ancien.jbemeric.com/wp-admin`.
