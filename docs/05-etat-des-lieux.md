# État des lieux, inventaire du réel

**Relevé le** : 1er août 2026
**Périmètre** : 18 pages HTML, 21 CSS, 18 JS, `_redirects`, `routes.js`, `dev-server.js`
**Méthode** : extraction mécanique (titres, metas, ancres, liens, images, requêtes Supabase), puis vérification empirique des points suspects par requêtes HTTP sur le serveur local.

> Ce document constate. Il ne juge pas et ne propose rien. Chaque affirmation ci-dessous a été vérifiée dans les fichiers ou par test. Ce qui n'a pas été vérifié est signalé comme tel.

> **Depuis le 4 août 2026, ne plus se fier à ce document pour ce qui est mesurable.** Lancer `node outil-dev/audit/audit.js`. Tirets cadratins, images manquantes, ancres et liens cassés, canoniques, `h1`, sélecteurs CSS morts, syntaxe JavaScript, unicité du pied de page et du menu : tout cela est désormais calculé en moins d'une seconde, et donc toujours à jour. Deux affirmations de ce relevé s'étaient révélées fausses faute d'être recalculées. Voir D-024.
>
> Ce que le document garde d'utile : l'historique daté, les causes racines, et tout ce qui relève du jugement plutôt que de la mesure.

> **3 décembre 2026, bascule de jbemeric.com.** Le nouveau site est servi sur `https://jbemeric.com` (projet Netlify `jbemeric-site`, équipe payante de Yoan), `www` y redirige. L'ancien WordPress répond sur `https://ancien.jbemeric.com` ; tout ce que le nouveau site n'a pas part en 302 vers lui. Canoniques, plan du site et emails de réservation en `https://jbemeric.com`. L'ancien projet Netlify `jbemeric` (compte yoan.emeric@gmail.com) existe encore et se construit toujours à chaque push sur `main`.

---

## 1. Les pages

```
Niveau 0   LE PROJET
           index.html                       11 Ko · 215 mots

Niveau 1   ACADÉMIE
           academie.html                    20 Ko · 772 mots
           ├ 1.1  academie/karting.html     16 Ko · 1031 mots
           └ 1.2  academie/competition.html 16 Ko · 912 mots

Niveau 2   COACHING
           coaching.html                    21 Ko · 953 mots

Niveau 3   STAGES & TRACK-DAYS                            [en chantier]
           track.html                       33 Ko · 1191 mots
           sections réelles : #stages · #trackdays · #voitures
           (#voiture-perso lié par le menu mais inexistant)

Niveau 4   PADDOCK
           paddock.html                     24 Ko · 402 mots
           sections réelles : #une · #blog · #forum · #media · #events
           ├ 4.1  paddock/articles.html      8 Ko · 40 mots (rendu JS)
           │      paddock/article.html       9 Ko · 7 mots  (gabarit JS)
           └ 4.5  paddock/palmares.html      8 Ko · 152 mots (rendu JS)

Hors menu  paddock/nos-voitures.html        19 Ko · 764 mots   [en chantier]
           Page complète, CSS dédié, absente de toute navigation.

Utilitaire admin/legal/contact.html         16 Ko · 107 mots
           admin/legal/mentions-legales.html  5 Ko
           admin/legal/confidentialite.html   4 Ko
           admin/login.html                 11 Ko
           admin/signup.html                13 Ko
           admin/mot-de-passe-oublie.html    4 Ko
           admin/dashboard.html             24 Ko
```

---

## 2. Anomalies vérifiées

### 2.1 Le serveur local ne lit pas `_redirects`

**Constat.** `outil-dev/dev-server.js` ne contient aucune gestion de redirection. Or de nombreuses pages utilisent des liens relatifs vers d'anciens chemins (`contact.html`, `articles.html`, `academie-competition.html`, `login.html`…), qui, combinés au `<base href="/">` présent sur les 18 pages, se résolvent en URLs racine couvertes uniquement par `_redirects`.

**Vérification par requête HTTP sur `localhost:3000`** :

| URL | Local | Production |
|---|---|---|
| `/` | 200 | 200 |
| `/index.html` | 200 | 200 |
| `/academie/karting.html` | 200 | 200 |
| `/paddock/palmares.html` | 200 | 200 |
| `/contact.html` | **404** | 301 → OK |
| `/articles.html` | **404** | 301 → OK |
| `/academie-competition.html` | **404** | 301 → OK |
| `/login.html` | **404** | 301 → OK |

**Portée.** Le site fonctionne en production. Il est partiellement cassé en développement local. Toute vérification faite en local sur ces liens donne un faux négatif.

**Effet de bord en production.** Ces liens fonctionnent, mais chaque navigation interne concernée passe par un aller-retour 301 supplémentaire. La navigation dépend de `_redirects` plutôt que de `routes.js`, alors que `routes.js` se déclare « source unique de vérité pour toutes les URLs du site ».

### 2.2 La sauvegarde locale du live-editor est cassée sur toutes les pages en sous-dossier

**Constat.** `live-editor.js` ligne 12 :

```js
var PAGE = (location.pathname.split('/').pop().replace('.html','')) || 'index'
```

Pour `/academie/karting.html`, `PAGE` vaut `karting`. `dev-server.js` reconstruit ensuite le chemin par `path.join(ROOT, page + '.html')`, soit `/karting.html`, qui n'existe pas.

**Vérification par POST sur `/save-html`** :

- `{"page":"karting"}` → `{"error":"Fichier introuvable : karting.html"}`
- `{"page":"index"}` → `200`

**Portée.** La sauvegarde locale ne fonctionne que pour les cinq pages restées à la racine : `index`, `academie`, `coaching`, `track`, `paddock`. Elle échoue sur les treize autres : les deux pages Académie, les quatre pages Paddock, et les sept pages utilitaires.

**Non vérifié.** L'impact sur la persistance Supabase, `PAGE` sert aussi de préfixe aux clés `site_content`. La sauvegarde distante peut fonctionner alors que le cache HTML local échoue. À confirmer.

**Risque latent.** `PAGE` étant dérivé du seul nom de fichier, deux pages homonymes dans des dossiers différents partageraient leurs clés de contenu. Aucun cas actuel.

### 2.3 Liens et ressources cassés

| Élément | Détail |
|---|---|
| `track.html#voiture-perso` | Entrée du menu principal. Aucun élément ne porte cet `id`. |
| `paddock.html#lib` | Lié depuis `index.html` **et** depuis `paddock.html`. L'ancre réelle est `#blog`. |
| `assets/images/jb-emeric-portrait.jpg` | Référencée par `academie/karting.html`. Absente du disque. Confirmée 404. |

### 2.4 Fichiers morts

> **Correction du 1er août 2026.** Une première détection ne cherchait que les balises `<script src>` et `<link rel=stylesheet>`. Elle ratait les imports de modules ES et produisait des faux positifs, dont un grave : `auth.js` avait été signalé comme mort alors qu'il porte toute l'authentification du site. Le relevé ci-dessous cherche chaque nom de fichier dans l'intégralité du dépôt.

**`auth.js` n'est PAS orphelin.** Il est importé comme module depuis un script inline :

```js
import { signIn, consumeReturnUrl, humanError } from '/assets/js/auth.js'
```

Utilisé par `admin/login.html`, `admin/signup.html` et `admin/mot-de-passe-oublie.html`.

### Fichiers réellement morts, déplacés dans `old/` le 1er août 2026

Sur décision de Yoan, ils sont déplacés et non supprimés.

| Fichier | Poids |
|---|---|
| `pages.css` | 31 Ko |
| `challenge.css` | 24 Ko |
| `adulte.css` | 23 Ko |
| `track-sessions.js` | 17 Ko |
| `section-contact.js` | 8 Ko |
| `sections-contact.css` | 4 Ko |
| `section-avis.js` | 4 Ko |
| `coming-soon.css` | 4 Ko |
| `sync-mirror.js.bak` | sauvegarde |

`pages.css` méritait une note : l'ancien MEMOIRE le décrivait comme le pilier de l'architecture CSS, « les règles communes à plusieurs pages ». Aucune page ne le chargeait. `adulte.css` et `challenge.css` apparaissaient dans `academie.css`, mais uniquement dans des commentaires citant l'origine des couleurs.

`track-sessions.js` interrogeait la table `events`, comme `track-render.js` qui, lui, est bien chargé par `track.html`.

**Vérifié après déplacement** : les 12 pages testées répondent toujours 200, et les 5 CSS déplacés renvoient bien 404 sans que rien ne les demande.

### 2.5 SEO

**Canonique pointant vers l'accueil.** `admin/legal/contact.html` déclare `<link rel="canonical" href="https://jbemeric.netlify.app/">`. Cette balise indique à Google que la page contact est un doublon de l'accueil. C'est l'anomalie SEO la plus sérieuse relevée : elle conduit à la désindexation de la page contact.

**Canoniques pointant vers d'anciennes URLs.** Neuf pages déclarent une canonique vers un chemin qui n'existe plus et n'est joignable que par redirection 301 : `academie/karting.html` → `/academie-karting.html`, `paddock/palmares.html` → `/palmares.html`, `paddock/nos-voitures.html` → `/nos-voitures.html`, et les six pages `admin/`. La redirection fonctionne, mais une canonique doit désigner l'URL finale.

**Canonique absente.** `paddock/articles.html`.

**Métadonnées absentes.** `paddock/article.html` n'a ni `<title>`, ni `<meta description>`, ni canonique. Son `<h1>` est une concaténation JavaScript. La page est intégralement rendue côté client : 7 mots de contenu statique. Les 29 articles importés de WordPress n'ont donc aucun contenu indexable.

**`<h1>` absent** : `paddock.html`, `admin/login.html`, `admin/signup.html`, `admin/dashboard.html`.

### 2.6 Contradictions entre les décisions actées et le site

> **Ce paragraphe est daté.** Il décrit l'état d'avant le 5 août. L'audit mesure ces deux points à chaque session, règle `referencement` : s'y fier plutôt qu'à ce qui suit.

**« PACA » dans les métadonnées : traité, D-020.** Plus une seule mention dans un `<title>`, une `<meta description>` ou une balise Open Graph des neuf pages du périmètre. Reste `paddock/nos-voitures.html`, hors périmètre, signalée sans être corrigée.

**Dans le corps des pages, il en reste.** Sept mentions au total, six dans `track.html` et une dans `coaching.html`, deux pages du périmètre qui n'ont pas encore été retravaillées. L'audit les classe en « à juger » et non en faute : une phrase de corps peut légitimement nommer une région, ce que D-020 interdit c'est d'en faire le positionnement. À trancher quand ces deux pages passeront sur l'établi.

**Parcours linéaire : traité.** La description de `academie.html` ne mentionne plus le Challenge. Le corps de la page annonce désormais trois entrées, D-026.

**Page « Stages » inexistante.** Le tableau des cinq offres du `MEMOIRE.md` la présente comme une page. C'est l'ancre `track.html#stages`.

### 2.7 Base de données

Tables interrogées, par fichier :

| Table | Interrogée par |
|---|---|
| `site_content` | `live-editor.js` |
| `events` | `admin.js`, `sync-mirror.js`, `track-render.js`, `track-sessions.js` (mort) |
| `docs` | `admin.js`, `paddock-modules.js` |
| `forum_threads` | `admin.js`, `paddock-modules.js`, `sync-mirror.js` |
| `forum_replies` | `paddock-modules.js` |
| `inscriptions` | `admin.js`, `track-render.js` |
| `users` | `admin.js` |
| `circuits` | `admin.js` |

`circuits` est documentée dans `MEMOIRE.md` comme non exposée via l'API REST, toute requête la concernant renvoie 400. `admin.js` l'interroge néanmoins. **Non vérifié** : le tableau de bord admin est-il fonctionnel sur ce point.

---

## 3. Incohérences de dates, à documenter, pas à corriger

Le site emploie quatre repères temporels qui semblent se contredire mais ne se contredisent pas :

- **1986** : début en karting (`paddock/palmares.html` : « 1986-2026 »)
- **1988** : Champion de France de karting (`MEMOIRE.md`)
- **1989** : création de l'école (`index.html` : « Depuis 1989 », URL Facebook `JBEMERIC.Since1989`)
- **« 40 ans de compétition »** (`academie.html`, `paddock/palmares.html`), 2026 − 1986
- **« 37 ans à former des pilotes »** (`academie/karting.html`), 2026 − 1989

L'ensemble est cohérent : quarante ans de carrière de pilote, trente-sept ans d'enseignement. Mais la distinction n'est écrite nulle part, ce qui expose à une « correction » qui casserait la justesse actuelle. À consigner dans le document éditorial.

---

## 4. Ce qui fonctionne bien

À préserver lors du nettoyage.

- **`routes.js`** : source centrale des chemins, commentée, avec un helper de page courante et un correctif pour les ancres sous `<base href="/">`. Bien conçu.
- **`_redirects`** : couverture complète des anciennes URLs, plus des raccourcis lisibles (`/karting`, `/palmares`, `/contact`).
- **`<base href="/">`** : présent sur les 18 pages, sans exception.
- **`sync-mirror.js`** : le mécanisme de ressource transversale existe déjà : il aspire `academie.html#portes`, `coaching.html#formules` et `track.html#sr-grid` pour les injecter dans l'accueil, et notifie le live-editor par `jbe-mirror-loaded`. C'est la base sur laquelle brancher le palmarès.
- **`nav.js` / `footer.js`** : autorité unique, injection dynamique, sous-menus cohérents avec l'arborescence.
- **Arborescence** : `academie/` et `paddock/` respectent déjà la hiérarchie voulue.
- **Métadonnées** : hors les cas listés en 2.5, les pages principales ont des `<title>` et descriptions rédigés, pas générés.

---

## 5. Questions ouvertes

À trancher par Yoan, hors de ce chantier.

1. **« Nos voitures »** : l'ancre `track.html#voitures` ou la page `paddock/nos-voitures.html` ? Les deux existent, la seconde est invisible.
2. **`track.html`** : reste une page longue à ancres, ou éclate en sous-pages ?
3. **`auth.js`** : code mort à supprimer, ou fonctionnalité jamais branchée à rétablir ?
4. **`paddock/article.html`** : le rendu 100 % client est-il assumé, ou faut-il rendre les 29 articles indexables ?
5. **Pages publiques dans `admin/`** : `contact`, `mentions-legales`, `confidentialite` en sortent-elles ?

---

## 6. Mise à jour du 4 août 2026

### 6.1 Résolu depuis le relevé du 1er août

- **2.1** et **2.2**, serveur local et sauvegarde du live-editor : corrigés (D-006).
- **2.5**, canoniques : les 15 pages qui en déclarent une pointent toutes vers l'URL finale. Vérifié fichier par fichier.
- **D-007**, tiret cadratin : appliqué au dépôt. 517 occurrences supprimées sur les 18 pages, 16 CSS et 16 JS. Conventions en D-015.

### 6.2 Encore ouvert, hérité du relevé précédent

- **2.3**, `track.html#voiture-perso` : l'entrée de menu existe toujours dans `nav.js`, `track.html` et `nos-voitures.html`, aucun élément ne porte cet `id`.
- ~~**2.3**, `assets/images/jb-emeric-portrait.jpg`~~ : corrigé le 4 août, voir 6.6.
- **2.5**, `<h1>` absent : `paddock.html`, `admin/login.html`, `admin/signup.html`, `admin/dashboard.html`.
- **2.5**, canonique absente : `admin/dashboard.html`, `paddock/articles.html`, `paddock/article.html`.

> **Rectification du 4 août 2026.** Le relevé du 1er août affirmait en 2.5 que `paddock/article.html` n'a « ni `<title>`, ni `<meta description>`, ni canonique ». C'est faux pour les deux premiers. La page porte `<title id="page-title">Article · JB EMERIC</title>` et `<meta name="description" id="page-desc">`, deux valeurs de repli que le JS écrase au chargement avec le contenu réel de l'article. Seule la canonique manque vraiment. Le fond du problème demeure : les 29 articles ne sont pas indexables, parce que le contenu est rendu côté client. Mais la cause n'est pas l'absence de balises.
- **2.6**, « PACA » : subsiste dans les `<title>` de `index.html`, `coaching.html`, `track.html` et `admin/legal/contact.html`, ainsi que dans le pied de trois pages `admin/`.

### 6.3 `track-render.js` ne s'exécutait jamais. Corrigé le 4 août 2026

**Constat.** `assets/js/track-render.js` ligne 250 contient une erreur de syntaxe. Les apostrophes de la chaîne ne sont pas échappées :

```js
? '<button class="sr-btn-inscr" onclick="openModal('' + (ev.type||'Stage') + '',…)">S'inscrire →</button>'
```

**Vérification.** `node --check` rejette le fichier. L'erreur est présente à l'identique dans `HEAD` et dans `origin/main`, elle est donc antérieure et n'a pas été introduite par un chantier récent.

**Portée.** `track.html` ligne 506 charge le fichier avec `type="module"`. Une erreur de syntaxe empêche l'évaluation du module entier, donc rien de ce qu'il définit n'existe au moment où la page vit :

| Perdu | Rôle |
|---|---|
| rendu des sessions | Le calendrier des track-days ne s'affiche pas |
| `window.vote` | Le vote pour ouvrir une session ne fonctionne pas |
| `window.openModal` / `closeModal` | La fenêtre d'inscription ne s'ouvre pas |
| `window.filterCards` | Les onglets de filtre sont inertes |

Autrement dit, toute la partie dynamique de `track.html` est morte, et l'était déjà avant la remise à plat. La page est marquée « en chantier », ce qui a probablement masqué le défaut.

**Correction du 4 août 2026.** Le défaut n'était pas seul. Comme le fichier ne parvenait jamais à s'évaluer, aucun des suivants n'avait pu se manifester. Ils sont apparus l'un après l'autre à mesure que le précédent tombait.

| # | Défaut | Nature |
|---|---|---|
| 1 | ligne 250 | Apostrophes non échappées dans le `onclick` généré |
| 2 | ligne 448 | `font-family:'DM Mono'` dans une chaîne à quotes simples |
| 3 | ligne 355 | Insertion automatique de point-virgule |

Le troisième est le plus instructif. Le bloc précédent se termine par `})()` sans point-virgule et le suivant commence par `(`, donc JavaScript lisait un appel de fonction sur le résultat du bloc précédent. Le fichier connaissait déjà le remède : la ligne 300 commence par `;(`. Sur les quatre blocs immédiatement invoqués du fichier, un seul n'était pas protégé.

**Ce qui a été changé sur le fond.** Le bouton d'inscription ne porte plus de `onclick` écrit dans la chaîne HTML. Les valeurs passent par des attributs `data-`, échappés par un helper `escAttr`, et le handler est branché après injection. Motif : un simple échappement aurait rétabli la syntaxe mais laissé le défaut vivant, puisque `circuits.nom` vaut par exemple « Circuit d'Hyères ». Voir D-018.

**Vérifié.** `node --check` passe sur les 17 JS du dépôt. Page chargée dans Chromium : plus aucune erreur non interceptée, seuls subsistent les trois `Failed to fetch` vers Supabase, attendus hors ligne et traités par les `try/catch`. Banc d'essai avec données simulées : la carte se construit, le bouton existe, l'apostrophe du nom de circuit survit à l'aller-retour, et le clic appelle `openModal` avec les quatre arguments attendus.

### 6.4 Deux anomalies mineures, préexistantes

- `admin/legal/contact.html` ligne 11 : la balise `<meta name="description">` se termine par `">>`. Le chevron surnuméraire injecte un `>` littéral dans le `<head>`.
- `paddock/nos-voitures.html` : la page porte un `<meta http-equiv="refresh" content="0;url=track.html#voitures">` tout en déclarant une canonique vers elle-même, et un `og:url` (`/nos-voitures.html`) qui ne correspond pas à cette canonique (`/paddock/nos-voitures.html`). C'est le cas que `docs/04` interdit, une canonique désignant une URL qui redirige. À relier à la question ouverte 1 de la section 5.

### 6.6 Le portrait manquant, et ce qu'il a révélé sur le serveur local

**Le symptôme.** `academie/karting.html` appelait `assets/images/jb-emeric-portrait.jpg`, absente du disque. C'était la seule image manquante du site, vérifié en croisant les 18 pages avec le contenu de `assets/images/`.

**Le remplacement.** `assets/images/Jean Baptiste EMERIC.png`, seul vrai portrait de JB dans le dépôt et jusqu'ici inutilisé. Le candidat au nom trompeur, `jb-emeric-pilote.jpg`, est en réalité une photo de la BMW 325i HTCC en piste, donc précisément la voiture que D-008 déclare morte.

**Le défaut de fond.** Le portrait ne se servait toujours pas après correction. `dev-server.js` ne décodait jamais l'URL demandée : `new URL(...).pathname` rend un chemin encodé, et il était passé tel quel à `path.join`. Conséquence, **tout média dont le nom contient un espace était en 404 en local**, alors qu'il fonctionne en production. Cela concernait aussi la photo de briefing enfant et les vidéos karting, déjà utilisées par le site.

C'est le même genre de piège que 2.1 : un défaut qui n'existe qu'en développement et qui fait conclure à tort qu'une ressource est cassée.

**Précaution.** Le décodage est placé avant la garde anti-traversée, sinon un `%2e%2e` serait passé au travers. Une URL mal encodée renvoie 400 au lieu de faire tomber le serveur.

**Vérifié.** Les trois médias à espaces passent de 404 à 200. Aucune régression sur un fichier normal, une page en sous-dossier ni une règle de `_redirects`. Six motifs de traversée testés contre une cible réelle hors racine, aucun ne renvoie son contenu, les échappements donnent 403. Portrait chargé dans Chromium : 344×330 rendu en 140×170, cadrage du visage correct.

### 6.8 Ressources transversales, un seul footer et un seul menu

**Le footer.** Constat de Yoan : le site est censé n'avoir qu'un pied de page pour toutes les pages. `admin/login.html` et `admin/signup.html` en affichaient trois. Un `auth-footer` compact, un pied de site complet recopié en dur et tronqué en plein mot sur `© 2026 JB EMERIC · Tous dr`, puis le vrai injecté par `footer.js`.

Conséquence, et c'est ce qui a rendu le défaut visible : la correction de `footer.js` du 4 août n'atteignait pas ces deux pages, qui continuaient d'afficher « Région PACA » depuis leur copie figée. Le bloc en dur portait aussi des liens vers les anciennes URLs à plat.

68 lignes retirées dans chaque fichier. Vérifié au rendu : une seule accroche par page, formulaires intacts.

**Le menu.** Contrôle équivalent : 17 pages sur 18 injectent la navigation par `nav-root` et `nav.js`, aucune ne porte de `<nav>` en dur. Vérifié au rendu à cinq profondeurs différentes, de la racine à `admin/legal/` : 14 onglets, un burger, un menu mobile, partout identique.

L'exception apparente est `admin/dashboard.html`, dont le `<nav class="sb-nav">` n'est pas le menu du site mais la barre latérale de l'interface d'administration. Rôle différent, présence légitime. Cette page n'a en revanche aucun pied de page, elle est la seule dans ce cas.

**Les liens en dur vers d'anciennes URLs.** Le relevé du 1er août signalait en 2.1 que la navigation dépendait de `_redirects` plutôt que de `routes.js`. 29 liens dans 9 pages pointaient encore vers les chemins à plat (`contact.html`, `academie-competition.html`, `login.html`, `articles.html`), rattrapés par une redirection 301 à chaque clic. Tous réécrits vers l'URL finale, que `routes.js` déclarait déjà.

**Vérifié** : les 15 liens internes distincts du site répondent 200 en direct, aucun ne passe plus par une redirection. Séquence des balises inchangée sur les 18 pages, seuls des attributs `href` ont bougé.

### 6.9 Le premier item de FAQ avait un filet invisible sur les deux pages sombres

**Constat.** Diagnostiqué par le rôle design par lecture de la cascade, puis confirmé au navigateur. Sur `academie/karting.html` et `academie/competition.html`, fond `rgb(4,10,30)`, le premier item de la FAQ portait un filet noir à 8%, donc invisible, alors que tous les suivants avaient le filet clair.

**Cause.** Deux définitions du même composant se superposent. `theme.css` pose `border-bottom` noir sur tout `.fq` et `border-top` noir sur `.fq:first-child`. Cette dernière règle a une spécificité de (0,2,0), supérieure au `.fq` simple de (0,1,0) des feuilles de page, donc elle gagne quel que soit l'ordre de chargement. Les deux pages sombres déclaraient bien un filet clair, mais seulement sur `.fq`, jamais sur `.fq:first-child`.

**Correction.** Les deux feuilles déclarent désormais leurs trois bordures explicitement, `border-top` sur `.fq`, `border-bottom:0` sur `.fq`, puis `:first-child` et `:last-child`. Elles ne dépendent plus de ce que `theme.css` leur impose. `theme.css` n'a pas été touché, donc aucune page à fond clair ne bouge.

**Vérifié au navigateur**, feuilles réelles chargées dans l'ordre réel, avec le bon `data-theme` :

| | avant | après |
|---|---|---|
| premier item, filet haut | noir 8%, invisible | blanc 8%, visible |
| items suivants, filet haut | blanc 8% | blanc 8% |
| filet bas, sauf dernier | 1px noir invisible | 0px |
| dernier item, filet bas | 1px | 1px |

Contrôlé identique sur les deux thèmes. Contrôlé inchangé sur `academie`, `coaching` et `track`, qui restent sur le comportement de `theme.css`.

**Effet de bord assumé** : chaque item non terminal perd le pixel de bordure invisible qu'il portait, soit environ 4 pixels sur une FAQ de cinq questions.

**Ce qui n'est pas corrigé ici.** Deux autres héritages de `theme.css` traversent toujours sur ces pages, le `?` jaune de `.fq-q::before` et le `padding-left:32px` de `.fq-a`. Ils sont visibles et cohérents, donc laissés en l'état. La consolidation de fond, qui ferait de `theme.css` la seule définition du composant avec des variables par thème, relève du chantier CSS non ouvert.

### 6.10 Le double `:root` de `paddock.css`, un piège dormant et non un bug

**Constat.** `paddock.css` portait deux blocs `:root`, lignes 205 et 276, déclarant des valeurs contradictoires. Le premier, recopié de `coaching.css` avec son en-tête « COACHING : DARK MODE PERFORMANCE », déclarait `--ink` en blanc. Le second le déclare en `#0d0d0d`.

Deux `:root` ont la même spécificité : **le dernier du fichier gagne pour tout le document**, y compris pour les règles écrites entre les deux. Le premier bloc n'appliquait donc aucune de ses valeurs.

**Ce que la vérification a corrigé dans le diagnostic initial.** Un premier test semblait montrer que les titres de vidéos du Paddock étaient invisibles, texte `rgb(13,13,13)` sur fond `rgb(7,16,31)`. C'était **faux**, et l'erreur venait du banc d'essai, qui omettait le conteneur `.yt-card`. Dans le balisage réel, ce conteneur a un fond blanc, donc le texte sombre y est correct et parfaitement lisible. Vérifié au navigateur avec la structure exacte.

Le défaut était donc dormant, pas actif : le bloc mort donnait seulement l'illusion qu'un thème sombre régnait sur cette partie du fichier. Le jour où quelqu'un ajoutait un élément en comptant sur `--ink` blanc, il obtenait du texte noir sans comprendre pourquoi.

**Correction.** Un seul `:root`. Vérifié avant suppression : `--night3`, `--ink-s` et `--ink-xs` n'avaient aucun consommateur dans tout le dépôt. `--sep` n'était lu sans valeur de repli que par `.hud-bar` et `.hud-item`, absents des trois pages qui chargent cette feuille, et dont les deux pages porteuses (`coaching.html`, `paddock/nos-voitures.html`) ne chargent pas `paddock.css`. Il a été rapatrié par précaution.

**Vérifié.** Relevé des 17 variables calculées avant et après, dans un navigateur : seules les trois sans consommateur ont disparu, toutes les autres valeurs sont identiques au caractère près, `--ink`, `--sep` et `--hero-overlay` compris. Capture de `paddock.html` après correction, page intacte.

### 6.11 `contact.css` et `legal.css` étaient des copies de l'accueil

**Constat.** Le rôle design avait relevé que ces deux feuilles partagent 136 lignes identiques, soit 98% de la plus petite. La bonne opération n'était pas de mutualiser ces lignes mais de les supprimer des deux côtés : ce sont des copies du CSS de l'ancienne page d'accueil, systèmes `.ov-sec`, `.btn`, `.cta-band` et `.palmares` compris, dont aucune des quatre pages concernées n'utilise quoi que ce soit.

**Méthode de vérification.** Pour chaque page, le DOM a été récupéré **après exécution du JavaScript**, donc avec la navigation et le pied de page injectés. Chaque sélecteur de la feuille a ensuite été confronté aux classes et identifiants réellement présents. Les sélecteurs à état (`:hover`, `.open`) ont été inspectés à part, pour éviter de déclarer mort un style qui n'apparaît qu'au clic : aucun faux positif, ils portaient tous sur des classes absentes.

| Feuille | Sélecteurs | Morts | Lignes avant | Après |
|---|---|---|---|---|
| `contact.css` | 142 | 131 | 184 | 30, commentaire compris |
| `legal.css` | 154 | 131 | 252 | 97 |

**Le cas `contact.css` est extrême.** `admin/legal/contact.html` n'utilise **aucune classe CSS**, tout son habillage passe par des attributs `style`. La feuille se réduit au reset, à trois règles d'élément et à une media query sur `#contact-grid`.

**Supprimés en connaissance de cause** : le bloc `:root` des deux fichiers, onze variables chacun. Dans `contact.css` aucun style en ligne de la page n'appelle `var()`. Dans `legal.css`, les deux seules variables consommées par les règles conservées, `--Y` et `--BN`, sont déjà déclarées par `theme.css`, chargée avant, avec les mêmes valeurs. L'animation `@keyframes pulse` de `contact.css` partait aussi : son unique usage était dans une règle elle-même morte.

**Vérifié.** Capture avant et après pour les quatre pages, comparaison octet par octet des images décompressées. **Identique au pixel sur les quatre**, soit 5,2 millions d'octets sans un écart pour `contact.html`.

### 6.12 Suite du nettoyage, `auth.css` et `track.css`

Même méthode que 6.11, avec une précaution supplémentaire indispensable ici.

**Le piège du contenu construit en JavaScript.** Sur `track.html`, le calendrier des sessions est fabriqué par `track-render.js`, donc ses classes n'existent dans aucun fichier HTML. Et dans ce bac à sable, Supabase est injoignable, donc elles n'apparaissent pas non plus dans le DOM rendu. Les déclarer mortes aurait cassé la page en production.

Parade retenue : recenser les **230 noms de classes que les scripts du site savent fabriquer**, plus les onze classes d'état ajoutées au clic (`open`, `active`, `selected`…), et les compter comme présentes. L'analyse ne supprime donc que ce qui n'apparaît ni dans le HTML, ni dans le DOM rendu, ni dans le JavaScript.

| Feuille | Règles retirées | Lignes avant | Après |
|---|---|---|---|
| `auth.css` | 132 | 403 | 222 |
| `track.css` | 58 | 572 | 445 |

`auth.css` portait le système « band » au complet plus un bloc de styles de FAQ, alors que les deux pages d'authentification n'ont ni l'un ni l'autre. `track.css` portait **un troisième nommage de FAQ**, `.faq-item` / `.faq-q` / `.faq-a`, alors que `track.html` emploie `.fq` comme le reste du site.

**Vérifié.** Capture avant et après des trois pages, comparaison octet par octet des images décompressées, puis une seconde passe après ajout des commentaires d'en-tête. **Identique au pixel à chaque fois.**

**Bilan des quatre feuilles allégées** : 1411 lignes avant, 794 après, aucune différence visible sur les sept pages concernées.

### 6.13 Les contenus du live-editor sont indexés par position, pas par identité

> **Rectification du 6 août 2026, précision de Yoan.** Cette section a d'abord été écrite comme un blocage majeur, au motif qu'elle mettait en péril le travail de JB. C'est faux : les 73 contenus enregistrés sont des **données de test saisies par Yoan** pour éprouver le compte, pas du contenu de production. « Tu peux repartir de pages blanches si nécessaire. »
>
> Le mécanisme décrit ci-dessous reste exact et vaut d'être connu, mais il ne bloque rien aujourd'hui. Il deviendra une vraie contrainte le jour où JB éditera pour de bon.

**Le mécanisme, qui reste vrai.**

**Le mécanisme.** `live-editor.js` attribue à chaque élément éditable une clé de repli calculée par un compteur, dans l'ordre du document : `txt-1`, `txt-2`, `img-1`. Un élément qui porte déjà un attribut `id` échappe à ce compteur et garde son identité.

**La conséquence.** Insérer ou retirer un seul élément éditable décale la numérotation de **tout ce qui suit dans la page**. La clé `txt-12` ne désigne alors plus le même paragraphe.

Un garde-fou existe, `_legacyTextSanity` : il compare le contenu enregistré au texte d'origine de l'élément, par longueur et par recouvrement de mots. En cas de désaccord, il refuse d'appliquer. C'est une bonne protection contre l'affichage d'un texte sur le mauvais élément, mais elle a un prix : **le contenu saisi par JB disparaît de l'écran**, remplacé par le texte du HTML, sans message.

Rien n'est perdu en base. Tout est perdu à l'affichage.

**L'ampleur, mesurée.**

| Page | Contenus | Positionnels | Stables |
|---|---|---|---|
| `academie.html` | 22 | 21 | 1 |
| `academie/karting-adulte.html` | 21 | 16 | 5 |
| `index.html` | 10 | 10 | 0 |
| `coaching.html` | 8 | 8 | 0 |
| `paddock/palmares.html` | 7 | 6 | 1 |
| `academie/competition.html` | 4 | 3 | 1 |
| `track.html` | 1 | 1 | 0 |
| **Total** | **73** | **65** | **8** |

**89 % des contenus de JB sont indexés par position.** Toutes les pages du périmètre sont concernées.

**Ce que ça coûtera le jour venu.** Toute insertion d'un élément éditable au milieu d'une page décale les clés suivantes, et les contenus concernés cessent de s'afficher. Aujourd'hui sans conséquence, les données étant des tests.

**Les issues, pour ce jour-là.**

1. **Figer les identités.** Donner un attribut `id` explicite à chaque élément éditable, en reprenant sa clé positionnelle. Sa clé cesse de dépendre de sa position. Ne demande aucun accès externe.
2. **Migrer les clés en base** vers les identifiants stables que le live-editor sait déjà calculer. Demande un accès Supabase.

**Règle à retenir en attendant** : avant que JB commence à éditer pour de bon, il faut que les pages qu'il touchera portent des `id` explicites sur leurs éléments éditables. C'est peu de travail fait tôt, beaucoup fait tard.

### 6.14ter La bibliothèque d'images ment sur ce qu'elle montre

**Trouvé le 7 août en cherchant une photo pour un hero. C'est le point le plus sérieux de la journée, et il demande une décision de Yoan.**

**Trois paires de fichiers sont identiques au bit près, sous des noms qui se contredisent.**

| Fichier | Identique à | Ce qu'on voit réellement |
|---|---|---|
| `peugeot-206-s16-ricard.jpg` | `lotus-circuit-du-luc.jpg` | Une Peugeot 206 jaune au Paul Ricard. Pas une Lotus, pas au Luc. |
| `bmw-325i-htcc.jpg` | `jb-emeric-pilote.jpg` | Une BMW 325i noire. Pas un portrait de JB. |
| `bmw-325i-htcc-cote.jpg` | `porsche-gt3-circuit-albi.jpg` | La même BMW de profil. Pas une Porsche, pas à Albi. |

Autrement dit, la même photo est servie sous le nom que la page réclamait. Le nom de fichier finit dans le `alt` et dans la légende, donc `paddock/nos-voitures.html` présente un parc illustré par des voitures qui ne sont pas celles annoncées.

**Deux problèmes plus graves que le nommage.**

**Ces voitures ne sont pas celles de JB.** La 206 porte la livrée « TEAM-DIOT-RACING », les noms de Sébastien et Louis BELLONE, et l'adresse `garage-tdr-competition.fr`. Les deux photos de BMW montrent une voiture « ONE UP RACING » pilotée par **JF. VISSEAUX**, numéro 34.

**La photo de la 206 porte le filigrane d'un photographe professionnel** : « RENCONTRES PEUGEOT SPORT, CIRCUIT PAUL RICARD, 2015 » et « © Daniel DELIEN / WWW.PRO-PHOTOS-SPORT.COM ». Elle est aujourd'hui le hero de `academie/competition.html`, la porte « Vers la Compétition » de l'Académie, et par le miroir elle apparaît sur la page d'accueil.

**Question des droits : tranchée le 7 août par Yoan.** « On la garde, JB a les droits. » Le sujet est clos, aucune session n'a à le rouvrir.

**Nommage : traité le 7 août**, sur demande de Yoan. Les trois noms qui mentaient ne sont plus employés nulle part. Les fichiers restent sur le disque, orphelins, en attente d'une validation individuelle de suppression comme le veut `CLAUDE.md`.

Deux cartes de `paddock/nos-voitures.html` ont perdu leur photo : la Lotus Elise Cup S et la Porsche 911 GT3 RS. Il n'existe aucune photo de ces deux voitures dans la bibliothèque, seulement des fichiers qui portaient leur nom. Un cadre vide vaut mieux qu'une voiture qui n'est pas celle annoncée.

**`paddock/nos-voitures.html` est une page morte, et je m'étais trompé sur la cause.** J'ai d'abord écrit que son contenu venait de Supabase, parce que le navigateur affichait « TRACK-DAYS & STAGES » là où le fichier dit « NOS VOITURES ». C'est faux. La ligne 10 du fichier porte :

```html
<meta http-equiv="refresh" content="0;url=track.html#voitures">
```

La page se sabordé au chargement et renvoie sur `track.html#voitures`. Ce que j'observais était donc `track.html`, pas une base de données. `curl` recevait bien le vrai fichier, le navigateur non : c'est ce décalage qui m'a induit en erreur.

**Conséquences.** Personne ne voit cette page, ni un visiteur, ni un moteur de recherche. Les corrections d'images qui y ont été faites sont donc sans effet visible ; elles restent justes dans la source. C'est la seule page du site à porter un `meta refresh`, et rien n'y mène sauf l'entrée `voitures` de `routes.js`.

**À trancher par Yoan** : soit la page revit et le `meta refresh` saute, soit elle disparaît et l'entrée de `routes.js` avec elle. La laisser dans cet état garantit qu'on y repassera du temps pour rien, comme aujourd'hui.

**Ce qui vaut au-delà de cette page.** Le live-editor ne voit que les `<img>` et les `<video>` déjà présents dans la page, `document.querySelectorAll('img, video')`. Retirer une balise `<img>` retire donc à JB la possibilité d'y mettre une photo lui-même. Un emplacement qu'il doit pouvoir remplir garde sa balise, avec une image d'attente s'il le faut.

**Mesuré désormais à chaque session** par `outil-dev/audit/regles/images.js`, qui compare les empreintes et non les noms. Il signale aussi 14 fichiers jamais employés.

### 6.14bis Les deux boutons d'entrée de la Compétition tombent sous la ligne de flottaison

**Mesuré le 7 août, capture à 1300 × 900.** `academie/competition.html` est la page où convergent les trois voies. Ses deux boutons d'entrée, « Kart 125cc » et « Formation voiture », ainsi que la barre de statistiques, se trouvent environ 60 à 80 pixels sous le bas de l'écran sur un portable. Il faut faire défiler pour voir les deux actions de la page.

**La cause.** `.hero` est en `min-height:100svh` avec `justify-content:flex-end`, donc tant que le contenu tient dans un écran il est calé en bas et tout se voit. Ici il déborde, à cause de la combinaison d'un `padding-top` de 180 pixels et d'un titre de trois lignes en `clamp(52px,9vw,128px)`. Les pages sœurs `karting-enfant` et `karting-adulte`, elles, tiennent.

**Corrigé le 8 août, et mon diagnostic était faux.** La mesure montre que les boutons étaient visibles et que seule la barre de statistiques débordait, de 56 pixels exactement. La cause : `competition.css` et `karting.css` oubliaient de soustraire la hauteur de la nav dans `min-height`. Voir D-051. J'avais estimé au lieu de mesurer, et rangé un bug en décision de direction artistique.

### 6.14 La version téléphone est cassée sur les pages Académie

Constat visuel, non traité sur décision de Yoan : « la version téléphone sera faite à la toute fin quand on aura fini le site entier ».

Sur un écran de 390 pixels, le texte et les boutons du hero débordent et sont coupés à droite, sur `academie/karting-adulte.html` comme sur `academie/competition.html`. Le titre « Pas des touristes. » s'affiche « Pas des tourist ». `overflow-x:clip` masque le débordement au lieu de le rendre visible, donc il n'y a pas de barre de défilement pour le signaler, les mots sont simplement tronqués.

**Piste non vérifiée** : les grilles écrites `repeat(2, 1fr)` ne peuvent pas descendre sous la largeur de leur contenu. Une piste de correction serait `repeat(2, minmax(0, 1fr))`, à confirmer.

**Fausse alerte à ne pas reprendre** : le bouton de menu semblait absent sur téléphone. Analyse des pixels de la barre : il est présent au bon endroit, simplement discret. Aucun défaut de navigation.

### 6.7 Diagnostics posés mais non appliqués, périmètre écarté par Yoan

Le 4 août, Yoan a limité le travail aux pages qu'il a déclarées **[défini]** dans `docs/01-architecture.md`, soit `coaching.html` et `paddock.html`. Soigner les métadonnées d'une page destinée à être refondue est du travail à refaire. Les constats ci-dessous sont donc établis et vérifiés, mais volontairement non corrigés. Ils évitent de refaire le diagnostic quand ces chantiers s'ouvriront.

**`footer.js` ligne 17 écrit « École de Pilotage · Région PACA » dans le pied de toutes les pages du site.** C'est la mention la plus diffusée de la région, et elle ne figurait dans aucun relevé antérieur. Une seule ligne à changer, mais elle modifie le rendu des 18 pages, donc elle attend l'accord de Yoan.

**Les `Disallow` de `robots.txt` sont périmés depuis la réorganisation en sous-dossiers.** Le fichier bloque `/admin.html`, `/login.html`, `/signup.html` et `/mot-de-passe-oublie.html`, c'est-à-dire exactement les anciennes URLs que `_redirects` renvoie en 301. Les URLs réelles sous `admin/` ne sont couvertes par aucune règle. La protection est nulle. À noter qu'un `Disallow` empêche le crawl mais pas l'indexation de l'URL nue.

Remède proposé, quand `admin/` passera en chantier :

| Page | Balise |
|---|---|
| `admin/dashboard.html` | `noindex,nofollow`, sans canonique |
| `admin/login.html`, `admin/signup.html` | `noindex,follow`, elles sont liées depuis la navigation publique |
| `admin/mot-de-passe-oublie.html` | `noindex,nofollow` |

Et dans `robots.txt`, remplacer les quatre règles obsolètes par `Disallow: /admin/` suivi de `Allow: /admin/legal/`, faute de quoi on bloquerait `contact`, `mentions-legales` et `confidentialite`, dont deux figurent dans `sitemap.xml`. Ce point tombe si les pages légales sortent de `admin/`, question ouverte 5.

**Footers statiques en double.** `admin/login.html` et `admin/signup.html` embarquent un pied de page recopié en dur, en plus du `<div id="footer-root">` alimenté par `footer.js`. Sur `login.html` il est tronqué au milieu d'un mot ligne 173 : `© 2026 JB EMERIC · Tous dr`, suivi directement des balises de script. Contraire au principe scalable, à supprimer au profit du seul `footer-root`.

**Le Challenge est encore nommé dans du texte visible.** `admin/legal/contact.html` ligne 39 propose des renseignements « sur nos stages, track-days, le Challenge ou le coaching vidéo ». Même chose dans `academie/karting.html` ligne 136 et dans un titre d'iframe de `academie.html` ligne 184. D-008 le déclare mort. Cas particulier des titres de vidéos YouTube : ce sont des intitulés de contenus qui existent réellement sur la chaîne.

**`paddock/nos-voitures.html`** cumule un `<meta http-equiv="refresh">` vers `track.html#voitures`, une canonique vers elle-même et un `og:url` vers une URL redirigée. Les trois se contredisent. Le remède dépend du sort de la page, question ouverte 1.

### 6.5 Hors de portée d'une modification de fichier

Le contenu saisi par JB dans le live-editor vit dans la table Supabase `site_content`. Il n'est pas dans le dépôt et n'a pas été traité par la passe D-007. Un cadratin subsiste dans le cache figé de `academie/karting.html` à ce titre, laissé volontairement. La base reste à passer en revue.

---

## 7. Mise à jour du 8 août 2026, le dashboard des événements

Décisions D-060 à D-066. Ce qui suit est l'état après correction.

### 7.1 Le dashboard admin, quatre défauts trouvés, quatre corrigés

Aucun ne se voyait dans l'audit : ils vivent tous à l'exécution, dans une page que l'outillage n'atteint pas.

| Défaut | Ce que JB constatait | État |
|---|---|---|
| Deux `loadEvents` concurrentes, la seconde écrivant dans `#events-tbody` absent du HTML | la liste s'affiche, puis le filtre Statut et la recherche ne répondent plus | corrigé, une seule fonction, le `tbody` porte l'identifiant |
| `${!vis}` sur une chaîne HTML, toujours faux | le bouton « Publier » ne publie jamais | corrigé, mécanique remplacée |
| UUID injectés sans guillemets dans sept `onclick` | erreur de syntaxe au clic, bouton inerte | corrigé, attributs `data-` et écouteur unique |
| Filtre `date_event >= aujourd'hui` | sept dates sur onze invisibles | corrigé, plus de filtre par défaut, sélecteur Période ajouté |

**Non vérifiable ici.** Le dashboard exige une session authentifiée et importe Supabase depuis jsdelivr, tous deux hors d'atteinte de cette machine. La nouvelle mécanique d'actions a été éprouvée sur un banc isolé : elle transmet un UUID réel intact et neutralise un identifiant hostile, là où l'ancienne échouait sur le premier et exécutait le second. Le reste attend un passage chez Yoan.

### 7.2 Doublons de fonctions restants dans `assets/js/admin.js`

Relevé, non corrigé, hors de la demande.

`window.togglePin` et `window.toggleThreadVisible` ne sont appelés par personne. `deleteThread` est défini deux fois : la seconde définition gagne, la première est morte. Sans conséquence aujourd'hui, mais c'est la même famille de piège que celle qui a coûté le filtre des événements.

### 7.3 Un numéro de téléphone de plus dans le site

Trois numéros y cohabitent, tous légitimes sauf un :

- **06 60 18 87 87**, le portable de JB, huit occurrences plus le pied de page.
- **04 42 32 87 87**, le fixe, mentions légales uniquement.
- **06 00 00 00 00**, un gabarit oublié, hors périmètre, laissé tel quel.

La règle `contacts` de l'audit refuse désormais tout numéro non déclaré et vérifie que le texte affiché correspond au numéro composé.

### 7.4 La page Événements sans sa base

La grille des dates ne contient qu'un mot d'attente que `track-render.js` remplace. Quand Supabase ne répond pas, le visiteur voit maintenant un message avec le téléphone et le courriel de JB, au lieu de « Chargement du calendrier… » indéfiniment. Deuxième message quand la base répond mais qu'aucune date n'est ouverte.

Vérifié à l'écran : le bloc de repli mesure 1051 × 350 px sur écran de 1300, le bouton est en or `#FFCF00` sur texte noir, et il compose bien le 06 60 18 87 87.

### 7.5 Ce qui reste ouvert sur les Événements

Aucun de ces points ne peut avancer sans Yoan.

- **Les quatre colonnes manquantes de `events`** : mode d'engagement, organisateur hôte, lien vers l'organisateur, coût. Proposées, non tranchées.
- **La forme de la page** : pages filles ou onglets, sachant que chaque type doit avoir son adresse.
- **Le bouton « je viens »**, sous sa forme allégée « dites-moi si vous venez ». Le vote a été retiré, rien n'a été mis à la place.
- **Le nombre de circuits et d'organisateurs qui comptent vraiment**, qui décide entre saisie manuelle et collecte automatisée.
- **La colonne `nb_votes` et la table `votes`**, plus écrites par personne. Les supprimer est irréversible.

---

## 8. Mise à jour du 8 août 2026, les événements réels

### 8.1 Ce que la page Événements montrait vraiment

Neuf dates à l'inscription, dont **six déjà passées** : 3 avril, 17 avril, 9 mai, 13 mai, 19 juin, 5 juillet. Toutes avec le badge « Inscriptions ouvertes ». La requête n'avait aucun filtre de date. Corrigé, D-067.

Trois boutons sur trois auraient par ailleurs ouvert la fiche d'une autre date que celle affichée, à cause d'un rattachement par position dans deux blocs concurrents. Corrigé, D-068.

### 8.2 L'état réel du calendrier de JB

Sur onze lignes dans `events`, au 8 août 2026 :

| | Nombre |
|---|---|
| Dates passées | 7 |
| Dates à venir | 4 |
| dont publiques | 3 |
| dont en préparation, invisibles | 1 |

Les quatre dates restantes : 29 août à Lédenon (en préparation, pas publique), 16 octobre à Brignoles, 15 novembre au Grand Sambuc, 12 décembre à Brignoles.

**Aucune inscription sur aucune date.** `nb_inscrits` vaut 0 partout, et la table `inscriptions` n'a jamais reçu de ligne depuis le site.

Trois circuits seulement sont employés sur les onze dates : Brignoles, Lédenon, Grand Sambuc. La table `circuits` en déclare quinze, dont Spa, Monza et Barcelone.

### 8.3 Le prototype de suivi

`outil-dev/prototype/evenements.html`. Hors du site, n'écrit rien, s'ouvre dans un navigateur. Montre les dates réelles et les quatre champs manquants. Voir D-069.

### 8.4 Les sources de veille repérées, non consultées

`trackdays.fr`, `calendrier-piste.fr`, `europatrackdays.com`, `circuitduvar.com`, `sambucdrivingacademy.fr`, `circuitpaulricard.com`, et l'ancien site `jbemeric.com/calendrier`.

**Aucune n'a pu être ouverte depuis ce poste.** Rien n'a été saisi dans la base à partir d'elles. Voir D-070.

### 8.5 Tout le dépôt est publié

`netlify.toml` déclare `publish = "."`. `outil-dev/`, `docs/` et `old/` sont donc en ligne. `robots.txt` les écarte désormais des robots, D-071. Ils restent accessibles à qui connaît l'adresse.

### 8.6 Les droits, cause première de « rien ne fonctionne »

Sept policies sur huit cherchent le rôle applicatif dans le mauvais claim du jeton. Elles sont fausses en toutes circonstances. Voir D-073.

| Table | Policy | Ce qui est refusé à JB |
|---|---|---|
| `events` | `events_admin_all` | ouvrir, masquer, supprimer, créer une date |
| `inscriptions` | `inscriptions_admin_read` | lire les inscriptions reçues |
| `circuits` | `circuits_admin_all` | ajouter un circuit |
| `docs` | `docs_admin_all` | publier un document |
| `users` | `users_admin_read` | voir la liste des utilisateurs |
| `forum_threads` | `threads_auth_update` | modérer un fil dont il n'est pas l'auteur |
| `forum_replies` | `replies_auth_update` | modérer une réponse dont il n'est pas l'auteur |

Seule `content_admin_write` sur `site_content` emploie le bon chemin, et le live-editor est la seule fonction d'administration qui ait jamais marché.

Migration écrite et non appliquée : `outil-dev/migrations/2026-08-08-role-admin-dans-les-policies.sql`.

### 8.7 Le formulaire d'inscription était refusé par la base

`inscriptions.event_id` porte une clé étrangère vers `track_days`, alors que le site envoie un identifiant de `events`. Chaque inscription est refusée. Voir D-075.

`track_days` est une table morte, une ligne de mars 2026, aucun fichier du dépôt ne la nomme.

Migration écrite, non appliquée : `outil-dev/migrations/2026-08-08-inscriptions-vers-events.sql`.

### 8.8 Les droits sont corrigés

Migration appliquée le 8 août, D-076. Vérifié après coup : un admin connecté peut écrire dans `events`, un client et un anonyme ne peuvent pas. Sur `inscriptions`, l'anonyme écrit sans pouvoir relire, JB relit tout.

**Le dashboard peut donc désormais fonctionner côté base.** Il reste un chantier côté interface, et Yoan a dit ne pas en avoir besoin à ce stade.

### 8.9 La chaîne d'inscription est réparée et testée

Clé étrangère corrigée, D-078. Formulaire vérifié dans le navigateur, D-079. Deux parcours permanents le protègent sans jamais écrire en base, D-080.

**Ce qui reste non vérifié** : les deux moitiés tournant ensemble sur le réseau. Ce poste ne joint pas Supabase.

### 8.10 Une décision en attente sur track.html

Le compteur « X dates, Y inscriptions ouvertes » était écrit par le script vers un identifiant absent de la page. Il ne s'est jamais affiché. Le code est retiré. Si Yoan le veut, il faut décider où le placer.

### 8.11 Les chemins de conversion du site

Le formulaire de contact perdait tous les messages, D-082. Corrigé sans créer d'infrastructure.

**Ce qui reste ouvert, et qui revient à Yoan** : aucune page de l'Académie ne propose de joindre JB dans son corps, D-083. Le seul appel à l'action visible en haut de toutes les pages est le bouton or du menu, qui mène à la création d'un compte.

Une table `messages` est écrite et non appliquée, D-084. Elle attend une section Messages dans le dashboard, sans laquelle les messages arriveraient là où personne ne regarde.

---

## 9. Mise à jour du 9 août 2026, karting et automobile

### 9.1 La confusion, et son étendue exacte

Voir D-090. **Rien n'est corrigé, la vérité manque.**

Dans la base, cinq événements placent une voiture au Circuit de Brignoles :

| Date | Type | Visible |
|---|---|---|
| 17 avril 2026 | Caterham · Voiture perso | oui |
| 13 mai 2026 | Caterham · Voiture perso | oui |
| 19 juin 2026 | Caterham · Voiture perso | oui |
| **16 octobre 2026** | Caterham · Voiture perso | **oui, à venir** |
| **12 décembre 2026** | Caterham · Fin de saison | **oui, à venir** |

Les deux dernières sont deux des trois seules dates que le public voit.

Dans les fichiers, sept occurrences : quatre lignes écrites en dur dans `paddock.html`, trois descriptions pour Google dans `track.html`.

`Circuit du Luc` existe dans la table `circuits` et **ne porte aucun événement**.

### 9.2 La question qui débloque tout

Où ont réellement lieu les journées Caterham ? Une réponse corrige cinq lignes de base et sept occurrences de fichier.

### 9.3 Ce qui a été mis en place

`outil-dev/audit/regles/circuits.js` signale désormais tout véhicule nommé attaché à une piste de karting. Sept fautes au 9 août, toutes vraies, contrôle négatif fait.

---

## 10. Mise à jour du 9 août 2026, l'état de la FAQ

### 10.1 Une table, trois tags

Les questions vivent dans la table `faq` : `question`, `reponse`, `tags text[]`, `ordre`, `visible`. Plus une seule question n'est écrite en dur comme source : le HTML des six pages garde les siennes en filet, servies uniquement si Supabase ne répond pas.

Le vocabulaire des tags compte trois valeurs, une par page qui porte un bloc FAQ. Voir D-117.

| Tag | Questions | Pages qui l'affichent |
|---|---|---|
| `academie` | 21 | `academie.html` et ses trois sous-pages |
| `coaching` | 5 | `coaching.html` |
| `evenements` | 4 | `evenements.html` |

29 lignes en base : une question porte à la fois `coaching` et `evenements`, « Puis-je venir avec ma propre voiture ? ».

La contrainte `faq_tags_connus` refuse toute autre valeur. Elle doit rester identique à `PAGES` dans `assets/js/gestion-faq.js`, sans quoi JB verrait un enregistrement refusé sans explication.

### 10.2 Ce qui reste à trancher, par JB et non par le code

Les quatre pages de l'Académie affichent la même liste de 21 questions. Une question née sur la page du karting enfant s'affiche donc aussi sur celle de la compétition. C'est la règle voulue par Yoan, et c'est à JB de trancher question par question dans l'onglet FAQ de `admin/gestion.html`, en décochant ou en masquant.

### 10.3 Ce que les instruments couvrent

Trois parcours : une page ne reçoit que les questions de son tag, une sous-page de l'Académie reçoit celles du parent, et la base coupée laisse les questions écrites dans la page. Les trois ont leur contrôle négatif.

Aucun ne touche la base : `fetch` est remplacé le temps du parcours.

---

## 11. Mise à jour du 9 août 2026, l'état des avis

### 11.1 Une table, un composant, trois pages

Les avis vivent dans la table `avis` : `auteur`, `contexte`, `texte`, `note`, `tags text[]`, `ordre`, `visible`. Le HTML des pages garde les siens en filet, servis si Supabase ne répond pas, et lus par les moteurs de recherche dans tous les cas. Voir D-118 à D-122.

Trois avis en base, aucun tagué, donc affichés partout.

| Page | Tag | Fond |
|---|---|---|
| `academie.html` | `academie` | sombre |
| `coaching.html` | `coaching` | sombre |
| `evenements.html` | `evenements` | sombre |

Le bloc était en dur sur les deux premières, avec les mêmes trois avis dans un ordre différent. La page Événements le reçoit pour la première fois, sur description de Yoan.

`evenement.html`, la page d'une date, n'a ni avis ni FAQ. Sa structure n'a pas été décidée.

### 11.2 Où vit quoi

| Fichier | Rôle |
|---|---|
| `assets/css/avis.css` | la forme, sept variables pour ce qui varie |
| `assets/js/avis.js` | le tri par page et le rendu |
| `assets/js/gestion-avis.js` | l'onglet de la fenêtre de gestion |

`theme.css` ne porte plus une ligne du bloc d'avis. Il a maigri de 96 lignes.

### 11.3 Ce que l'audit signale depuis

`theme.css` passe de « 0 faute » à « 1 faute » : 7 sélecteurs morts sur 16, soit 44 %, au-dessus du seuil de la règle. Ces sélecteurs sont antérieurs et ne sont pas nouveaux, c'est le pourcentage qui a bougé quand le fichier a maigri.

Il s'agit du bloc « page suivante » au complet : 7 règles `.next-link` et `.nl-*`, plus 25 variables `--next-*` qui n'existent que pour les alimenter. Aucune page du site ne porte ce balisage. `live-editor.js` en déclare encore trois comme modifiables.

Rien n'est supprimé : c'est une décision, elle est notée dans `docs/08` section C.

---

## 12. Mise à jour du 9 août 2026, la fiche d'inscription

### 12.1 Où vit quoi

| Fichier | Rôle |
|---|---|
| `assets/js/inscription.js` | le balisage et les gestionnaires |
| `assets/css/inscription.css` | la forme, ses couleurs comprises |

Deux pages la chargent : `evenements.html` et `evenement.html`. La seconde peut désormais ouvrir la fiche, ce qui n'était pas le cas. Voir D-123 à D-126.

Bilan des lignes : `evenements.html` perd 140 lignes de balisage, `track.css` 187, `track-render.js` 155. Ce dernier ne s'occupe plus que de la grille et de ses filtres.

### 12.2 Deux défauts trouvés en chemin, tous deux corrigés

`track-render.js` définissait sept fonctions **deux fois**. Le fichier étant chargé en module, c'est la série du haut qui servait, et la série du bas était morte. Elle était aussi fausse : elle cherchait deux champs absents de la page et envoyait un `mailto` au lieu d'écrire en base.

L'écoute de la touche Échap, en dernière ligne du fichier, appelait la version morte de `closeModal`. Elle ne fermait que la boîte et laissait le voile. Un visiteur qui ouvrait la fiche puis appuyait sur Échap se retrouvait devant un écran sombre et vide. Prouvé par un parcours écrit avant la correction, corrigé, reprouvé.

### 12.3 Ce que l'audit signale depuis

Deux fautes, toutes deux du même genre, et toutes deux des seuils franchis par des fichiers qui ont maigri.

| Feuille | Sélecteurs morts | Origine |
|---|---|---|
| `theme.css` | 7 sur 16, soit 44 % | le bloc « page suivante », antérieur, décrit en 11.3 |
| `track.css` | 48 sur 118, soit 41 % | débris de la réécriture de `track.html` en `evenements.html` |

Les 48 de `track.css` sont les règles de l'ancienne mise en page, `.sec`, `.kick` et leurs voisines, restées quand le balisage a été refait. Ils étaient déjà relevés comme tâche, à 50 sur 176. Le pourcentage a bougé quand la fiche est sortie du fichier.

Rien n'est supprimé. Les deux attendent une réponse, notées dans `docs/08` section C.

---

## 13. Mise à jour du 9 août 2026, la veille des dates de circuit

### 13.1 Ce qui fonctionne, mesuré

La base va lire les calendriers des circuits et dépose ce qu'elle trouve. JB trie dans l'onglet Veille. Voir D-131 à D-136.

| Étape | État |
|---|---|
| Lecture d'un calendrier réel | 200, 18 dates extraites du Circuit du Var |
| Dédoublonnage d'un second passage | 18 revues, 0 nouvelle |
| Décisions de JB conservées entre deux passages | oui, vérifié |
| Source injoignable signalée, sans bloquer les autres | oui, 404 nommé |
| Retenir crée un événement en brouillon | oui, `roulage-autos-circuit-du-luc-18-aout` |
| Passage quotidien | `pg_cron`, tous les jours à 5 h UTC |

### 13.2 Pourquoi le poste de travail ne peut pas le faire

Le proxy de sortie refuse tout sauf Anthropic. `curl` sur `trackdays.fr`, `circuitduvar.com`, `circuitpaulricard.com` et même `supabase.co` répond 403 au CONNECT. `WebFetch` est refusé sur les mêmes domaines.

La base, elle, a le réseau. L'extension `http` lui permet d'aller lire les pages. C'est donc elle qui fait la veille, et ce n'est pas un contournement : c'est de toute façon là que ça devait tourner, puisqu'un navigateur ne peut pas lire un site tiers à cause du CORS.

### 13.2 bis Toute la saison, et non trois semaines

L'agenda du circuit ne publie que 18 dates, la plus lointaine au 30 août. Le sitemap des pages d'événement les porte toutes, avec titre, photo et date de dernière modification, mais sans la date de l'événement.

Une file lit donc les pages une à une, bornée à quinze mois de recul pour ne pas tirer 1,7 Go sur le site d'un petit circuit. Voir D-137 à D-139.

| Mesure | Avant | Après |
|---|---|---|
| Dates connues | 18 | plus de 100 |
| Date la plus lointaine | 30 août 2026 | 17 décembre 2026 |
| Pages à lire | 1940 | 351 |

Chaque candidat porte sa photo et le lien vers sa page chez le circuit.

### 13.3 Une seule source pour l'instant

`veille_sources` contient une ligne : l'agenda du Circuit du Var, parseur `wix-events`, rattaché au Circuit du Luc.

Les six autres sources repérées en 8.4 ne sont pas branchées. Chacune demande de regarder la forme de sa page et d'écrire son parseur. Ajouter une source qui a la même forme est une ligne dans `veille_sources`, sans une ligne de code.

### 13.4 Ce que la veille ne fait pas, volontairement

Elle ne publie rien. Retenir crée un événement invisible, au statut `Potential`, sans prix ni mode ni résumé. JB le complète dans l'onglet Track-days puis le rend visible.

Elle ne filtre pas non plus. Sur les 18 dates du Circuit du Var, 2 sont des roulages autos, 2 des roulages motos, 13 des stages de l'école du circuit et 1 un événement privé. Aucune règle écrite d'avance ne dira lesquelles intéressent JB : ça dépend de ses accords et de son agenda.

---

## 14. Mise à jour du 11 août 2026, la barre de filtres et les dates du site

### 14.1 Le dashboard, ce qu'on voit à l'ouverture d'un onglet

Une seule ligne au-dessus du tableau : un champ de recherche, puis une liste dépliante par catégorie, puis « Tout afficher ».

Sur la Veille, avec les 147 candidats en base, les catégories sont : discipline, « peut-on venir avec sa voiture ? », circuit, pays, région, qui organise, mois, durée, état. Une catégorie qui n'offre qu'une seule valeur ne se dessine pas.

Le bouton d'une catégorie porte une pastille avec le nombre de choix pris. Au delà de sept valeurs, le panneau gagne son propre champ pour filtrer la liste : c'est le cas des circuits, il y en a 31.

**Ce qui est prouvé par un parcours**, cinq nouveaux, tous joués à 1400 px :

| Ce qui est vérifié | Pourquoi ça compte |
|---|---|
| La recherche et toutes les catégories tiennent sur une ligne | C'est la demande, mot pour mot |
| Déplier une liste l'affiche vraiment, un clic ailleurs la referme | `element.click()` réussit sur du caché, voir `docs/07` § 2.15 |
| Cocher une case ne referme pas la liste | Sinon on ne peut cocher qu'une valeur à la fois |
| La recherche filtre le tableau et garde le curseur | Le tableau est reconstruit à chaque frappe |
| « Tout afficher » efface la recherche et les cases | |

Les deux mécanismes ont été prouvés par contrôle négatif : recherche débranchée et curseur non rendu, les parcours voient les deux.

### 14.2 La recherche, ce qu'elle couvre

Toutes les valeurs de la ligne et de ses objets joints. Les identifiants sont écartés. Accents et casse ignorés. Plusieurs mots doivent tous être présents, dans n'importe quel ordre.

Rien à déclarer dans un onglet : une colonne ajoutée demain est cherchable le jour où elle arrive.

### 14.2 bis La veille lisait une page sur dix-sept

`grandauto.fr` publie **1701 dates**, l'en-tete `x-wp-total` le dit. La veille en lisait 100 et en gardait 60.

La pagination existait, son test d'arret etait faux : il comparait `par_page` au nombre de dates **retenues**, pas au nombre de lignes rendues par l'API. La source etant parcourue par identifiant decroissant, la premiere page melange du passe et de l'avenir. 100 lignes rendues, 60 retenues, 60 < 100, fin de boucle.

Mesure apres correction :

| | Avant | Apres |
|---|---|---|
| Candidats en base | 147 | 688 |
| Circuits nommes | 33 | 93 |
| Circuits francais | 22 | 44 |
| Dates visibles a l'ouverture de l'onglet | 35 | 270 |

Horizon a 3 mois. Elargir l'horizon ne coute aucune requete supplementaire, la memoire est separee de l'affichage.

### 14.3 Les candidats portent tous un circuit et un pays

Avant : 87 candidats sur 145 sans pays ni circuit, tous ceux du Circuit du Var et de Lédenon, donc masqués par le filtre « France » posé par défaut. Après : zéro. 35 dates visibles à l'ouverture au lieu de 18.

La règle est dans le déclencheur : une source rattachée à un circuit donne son circuit, son pays et sa région à ses lignes. Ce que la ligne porte déjà l'emporte.

### 14.4 Les dates affichées sur `evenements.html`

Six, toutes réelles, toutes issues de la veille :

| Date | Circuit | Source |
|---|---|---|
| 18 août 2026 | Circuit du Luc | Circuit du Var, agenda |
| 19 août 2026 | Circuit du Luc | Circuit du Var, agenda |
| 11 septembre 2026 | Circuit de Lédenon | Lédenon, journées autos |
| 13 septembre 2026 | Circuit du Luc | Circuit du Var, agenda |
| 16 septembre 2026 | Circuit du Luc | Circuit du Var, agenda |
| 9 octobre 2026 | Circuit de Lédenon | Lédenon, journées autos |

Les six anciennes ont été supprimées : trois `PROTOTYPE`, trois lignes d'avant la remise à plat. Les sept dates passées, archivées le 10 août, ne sont pas touchées.

**Ce qui manque encore sur ces six lignes** : le prix, et la confirmation que JB y sera. Ni l'un ni l'autre ne se déduit d'une source.

### 14.5 Les photos

Les quatre dates du Circuit du Luc portent la photo publiée par le circuit, importée par la veille. Les deux de Lédenon n'en ont pas à la source et portent une photo du dépôt.

Le repli, quand une date n'a pas de photo du tout, montre désormais une voiture sur circuit. Il montrait un kart, ce qui illustrait un track-day en voiture personnelle par une photo de karting.

---

## 15. Mise à jour du 11 octobre 2026, le site karting et son audit

### 15.1 Ce qui se voit

Huit pages, la liste qui fait foi est `outil-dev/audit/perimetre.js` : accueil, Académie, karting enfant, karting adulte, contact, mentions légales, confidentialité, connexion. Le reste est masqué sans être supprimé (D-186), par la section 5 de `theme.css`, à laquelle s'ajoute le 11 octobre le bloc boutique de la page Contact.

### 15.2 L'audit en huit angles

Six angles ont rendu leur relevé : rendu ordinateur, rendu téléphone, exécution du code, base de données, contenu, référencement et accessibilité, masquage. Les angles code et performance ont été coupés deux fois par la limite d'usage et n'ont rien rendu. Chaque constat porte une preuve mesurée et un contrôle négatif ; la conversation principale l'a revérifié avant d'y toucher.

Ce qui était réellement cassé, et qui est corrigé :

| Défaut | Décision |
|---|---|
| Rôle administrateur lisible et modifiable par l'utilisateur lui-même | D-193 |
| Stockage des médias modifiable par un visiteur anonyme, trois vues et les brouillons lisibles | D-197 |
| Page blanche quand Supabase ne répond pas | D-194 |
| Trois anciens textes de base affichés au mauvais endroit | D-187 |
| Section Académie de l'accueil vide depuis le 14 août | D-191 |
| En-tête de 92 px sur téléphone, page ouverte décalée | `nav.css`, bouton du menu sorti du flux |
| 45 Mo de vidéo chargés par un téléphone tenu à l'horizontale | D-199 |
| Connexion introuvable sur téléphone | D-192 |
| Libellés illisibles, voile du hero de l'Académie à l'envers | D-201, D-202 |
| Préférence « réduire les animations » ignorée | D-200 |
| Filet de secours périmé, contenu masqué encore téléchargé | D-206 |

Le reste, trié selon `CLAUDE.md` : les améliorations et les décisions qui reviennent à Yoan sont dans `docs/08`, les questions de faits dans le questionnaire « Questions pour JB, Académie et karting ».

### 15.3 À savoir avant la mise en ligne

- **JB doit se déconnecter puis se reconnecter une fois**, pour que son jeton porte le rôle lu dans `app_metadata` (D-193).
- **Un envoi de photo par JB échoue tant que le code n'est pas publié** : l'ancien code envoie avec la clé publique, que le stockage refuse désormais (D-197).
- La connexion et la sauvegarde d'un texte par JB restent hors de portée des outils de ce bac à sable (`docs/08`, A).

## Mise à jour du 6 novembre 2026, accueil vitrine et Académie (D-212)

- `index.html` : hero, preuves, activités (cartes pilotées par `data-route`), dates (cartes d'exemple tant qu'aucune date), avis (masqués), FAQ six questions, appel. Plus de `snap.css`.
- `academie.html` : deux journées développées et cinq niveaux nommés, déroulé, dates, palmarès généré (`palmares-une.js`), barre de réservation. Plus de `snap.css`.
- Nouveaux : `assets/js/dates.js`, `assets/js/palmares-une.js`, `assets/css/dates.css`.
- Vérifié : audit à 0 faute, parcours tous verts dont trois nouveaux (carte de l'accueil, palmarès égal aux résultats à la une, barre visible sur téléphone), contrôle négatif du palmarès, dates rendues avec une table simulée pleine puis vide. Aucune date karting à venir en base à ce jour.

## Mise à jour du 9 novembre 2026, dashboard karting (D-213, D-214)

- `admin/gestion.html` : onglets Formules, Dates karting, FAQ, Avis, ouverts par le bouton « Dashboard » de la barre d'édition.
- Base : 4 formules karting, `events.formule_id`. Aucune date karting saisie à ce jour.
- Pas encore faits : protection d'écriture (majuscules, collage), réservation et paiement, bons cadeaux, emails automatiques, import des vrais avis.

## Mise à jour du 10 novembre 2026, protection d'écriture (D-215)

- `assets/js/texte-propre.js` : majuscules oubliées, ponctuation, espaces, à l'enregistrement, dans les pages et le dashboard.
- Restent : réservation et paiement, bons cadeaux, emails automatiques, import des vrais avis.

## Mise à jour du 19 novembre 2026, boutique, emails, contact (D-218 à D-221)

- Boutique PayPal en Sandbox, active : essai de paiement réussi le 19 novembre. Variables Netlify posées sur le compte yoan.emeric@gmail.com (le site n'est pas sur l'autre compte Netlify).
- Emails Brevo (réservation, bon cadeau, message de contact) : code prêt, éteint jusqu'à `BREVO_API_KEY`. JB a déjà un compte Brevo ; domaine jbemeric.com chez OVH, DNS à régler.
- Formulaire de contact : envoi direct, messages rangés dans le dashboard. Réponse depuis l'onglet Messages ou l'assistant, mise en forme et aperçu avant envoi, historique par conversation (D-228). Réponses depuis Outlook : construites, éteintes (D-230).
- Tableau de bord : quatre espaces (Aujourd'hui, Agenda, Clients, Réglages), modèles de dates, fiche d'une date avec ses inscrits, clients regroupés (D-232). Calendrier à gros boutons, « Écrire aux familles » d'un stage (D-233), thème clair (D-234). Lignes qui ouvrent la chose, fiche client à gros boutons, listes en cartes sur téléphone, textes agrandis (D-236). Écrans du tableau de bord dans le ChatGPT de JB et ponts entre les deux (D-235), en attente de l'actualisation de l'application dans son ChatGPT. Sur le site d'essai seulement au 6 décembre.
- Tarifs : onglet « Tarifs » des Réglages, calcul réglable du prix selon le nombre d'enfants, barème à valider (D-231).
- Restent : avis Google (clé), Trustpilot et TripAdvisor, passage PayPal en réel, réunir les deux comptes Netlify.

## Mise à jour du 29 novembre 2026, les avis (D-222)

- Accueil et Académie : plus de cartes d'exemple. Lien vers la fiche Google, widgets officiels TripAdvisor (« Lire les avis » sur l'accueil, « Extraits d'avis » sur l'Académie).
- Avis Google en direct : en attente de l'API Business Profile (demande du 29 novembre). Fiche Google Business à valider par Yoan, textes prêts dans la fiche de chantier.
- Les trois avis de la table `avis` restent en base ; ils sortent (`visible = false`) quand les avis Google arrivent.

## Mise à jour du 30 novembre 2026, trois parcours karting

- Pages publiques karting : Académie (enfant `#enfant`, adulte `#adulte`), Compétition karting (`academie/competition-karting.html`, sur devis), Groupes (`groupes/karting-groupes.html`, `#entreprises`, `#colonies`). Fiche `docs/chantiers/2026-11-30-pages-karting-trois-parcours.md`.
- Archivées dans `old/` : karting enfant, karting entreprise, karting colonie. Leurs adresses renvoient vers les ancres.
- `PAGE_ALIASES` : `competition-karting` lit `karting`, `karting-groupes` lit `karting-entreprise`.
- **12 décembre 2026 (D-257)** : Compétition karting refaite et réaffichée ; elle ne lit plus `karting` (alias retiré). `assets/css/karting.css` ne sert plus qu'à `courses-karting.html` (masquée) et aux pages de `old/`.

**3 décembre 2026, menu agrandi** (demande de JB, mesure raisonnable selon Yoan) : onglets en 12 px et 80 % d'opacité (10 px et 55 % avant), 11 px entre 700 et 1199 px de large ; bouton de connexion en 11 px. Défaut antérieur relevé, non corrigé : entre 700 et 1000 px environ (tablette), le bouton « Se connecter » sort de l'écran à droite (mesuré avant et après le changement : 947 px pour un écran de 768).

## Mise à jour du 9 décembre 2026, refonte de l'Académie (D-238)

- `academie.html` : `#parcours` (formateur et forfaits, un écran sur ordinateur), `#deroule` avec `#niveaux` (escalier et journée en photos), `#dates` (cartes avec photo, filtres Enfant et Adulte), `#videos`, `#avis`, `#faq` (trois colonnes). Plus de prix en haut de page.
- Les textes que JB avait saisis (Aubagne, parents, diplôme de 18 h, citation) sont écrits dans le HTML avec un id. Les anciennes clés positionnelles de la base ne servent plus pour ces blocs.
- Nouvelle image : `assets/images/jb-emeric-bilan-plan-circuit.jpg` (extrait de la vidéo « Les bases du pilotage »).
- Fonctions nouvelles : `videos-youtube` (à la demande), `photo-circuits` (chaque nuit à 3 h). Elles ne tournent que chez Netlify : en local, 404 attendue.
- Circuits sans photo au 9 décembre : Hyères, Barcelone, Magny-Cours, Trets, Grand Sambuc, Rove, Cuges-les-Pins, KIP La Penne (rien de libre et sûr trouvé). Les dates de ces circuits prennent la photo par défaut.

## Mise à jour du 9 décembre 2026, bons et avoirs (D-240)

- Base : `bons_cadeaux` gagne `nature`, `solde`, `source_inscription_id` ; `inscriptions` gagne `code_montant`, `code_nature` ; `events` gagne `cloture_le`, `cloture_nb` ; fonction `code_debiter` (clé de service seulement). Migration `outil-dev/migrations/2026-12-09-avoirs.sql`, appliquée.
- Fonctions : `_avoirs.js` (calcul, clôture, codes), `avoirs.js` (tableau de bord), routes de l'assistant `stages/{id}/cloture` et `codes`, outils `cloturer_stage` et `creer_code`. `paiement-creer` déduit un code en partie, `paiement-valider` le débite après l'encaissement.
- Site : la fenêtre de réservation dit ce que le code règle et ce qui reste à payer.
- Tableau de bord : Agenda, clôture d'un stage passé ; Clients, onglet « Bons et avoirs » avec « + Créer un code ».
- Parcours : deux nouveaux, tous passent ; contrôle négatif fait sur les deux.
- Pas encore en ligne au 9 décembre (une publication déjà faite ce jour-là).

## Mise à jour du 10 décembre 2026, Mon compte (D-241)

- Page `compte.html` (dans le périmètre de l'audit), `assets/js/compte.js`, `assets/css/compte.css` ; fonctions `compte.js` et `_compte.js` ; mail `lienCompte` dans `_emails.js`.
- Base : table `contacts`, colonnes `inscriptions.codes` et `code_offert`, fonction `code_rendre`. Migration `outil-dev/migrations/2026-12-10-espace-compte.sql`, appliquée.
- Menu : « Mon compte » à la place de « Se connecter ». Espace Clients du tableau de bord : compte, choix des mails et enfants sur la fiche.
- Réservation : une famille connectée trouve la fenêtre remplie (« Pour qui ? ») et tous ses codes déduits.
- Vérifié : parcours (4 nouveaux, tous passent, contrôle négatif fait), calcul à plusieurs codes sur base simulée, connexion réelle sur le site d'essai par Yoan.
- Pas encore sur jbemeric.com au 10 décembre au matin.

## Mise à jour du 11 décembre 2026, passe SEO (D-242)

- Données structurées : école (`SportsActivityLocation`), JB (`Person`), dates (`Event`), fil d'Ariane, vérifiées dans un navigateur sur l'accueil, l'Académie, le palmarès et le contact.
- Icône : `favicon.ico`, `favicon.svg`, `assets/images/LOGO/apple-touch-icon.png`, `icone-192.png`, `icone-512.png`, `site.webmanifest`.
- `robots.txt` réécrit ; noindex des pages privées dans `netlify.toml` ; plan du site daté automatiquement.
- Dimensions d'images : tailles affichées identiques avant et après (relevé navigateur, 1300 et 390 pixels).
- Parcours et audit : tout passe.
- Reste dans la page palmarès le texte visible « Champion de France Formule Ford 1988 », à faire confirmer par JB.

## Mise à jour du 11 décembre 2026, mails aux familles et bon en PDF (D-246)

- Fonctions : `mails-familles` (planifiée, 16 h UTC), `mails-familles-essai`, `_bon-pdf.js`, `_bon-pdf-donnees.js` ; `_emails.js` (rappel, avis, pièce jointe), `resume-quotidien.js` (ligne des rappels), `_messages.js` (exporte `famillesDe`).
- Base : `events.heure_rdv`, `rappel_le`, `avis_le`, appliquée.
- Tableau de bord : « Heure de rendez-vous » sur une date ; « Imprimer le bon » dans Bons et avoirs.
- **En attente de JB** : le texte « À apporter » et « Fourni » du rappel (casque, combinaison et gants fournis ?), dans `_emails.js`.
- Vérifié en local : deux mails sur trois inscriptions (deux enfants d'une même famille, un mail), marque posée en production et pas en essai ; PDF rendu et relu en image ; pièce jointe sur le bon acheté et le bon de JB, aucune sur l'avoir.
- **Banc `outil-dev/boutique.js` : 10 scénarios en échec, avant comme après ce chantier** (même nombre avec le travail mis de côté). La fausse base répond « date plus ouverte » : le banc n'a pas suivi les changements de la boutique (codes, statuts). À reprendre.
- Pas encore sur jbemeric.com.

## Mise à jour du 11 décembre 2026, Paddock (D-247)

- `paddock.html` : une lue dans la base (événements, forum, vidéos de la chaîne), agenda écrit à la main et pavé « En chiffres » retirés, description Google corrigée. Toujours masquée.
- Forum : fonction `forum.js`, fenêtre « Nouveau sujet », réponses, tout texte de visiteur échappé. Les discussions ne s'ouvraient pas (guillemets cassés dans le clic) : corrigé.
- Base : `forum_replies.visible`, lecture publique des réponses visibles, droits de JB (lire, masquer, effacer), écriture directe retirée. Appliqué.
- Gestion : onglets Forum et Réponses (`gestion-forum.js`).
- Vérifié : fonction sur fausse base (piège, lien, nom réservé, sujet absent, JB connecté) ; page dans un navigateur (une, forum, envoi, réponse) ; contrôle négatif de l'échappement fait. Audit : 5 fautes, toutes antérieures (`track-render.js`, `track.css`, images). Parcours : 7 échecs, antérieurs (accueil, page Événements).
- Forum : 6 sujets d'avril cachés (Challenge, BMW HTCC), 23 visibles sans tiret cadratin. Le mail du soir de JB compte les messages du forum (testé sur fausse base, contrôle négatif : rien posté, pas de mail).


## Page Groupes, 10 décembre 2026 (D-243)

- `groupes/karting-groupes.html` publique, dans le périmètre, au plan du site, dans le menu (Groupes ▾ Entreprises et CE, Colonies et centres de loisirs) et le pied de page.
- Contenu : haut de page ; Entreprises (vidéo `fDfKSUysAcc`, formules, effectifs, circuits, prestations, références, deux photos Eurocopter) ; Colonies (vidéo `9CetfUR_MrU`, âges dès 4 ans, six enfants par session, périodes, lieux, rôles, papiers) ; bande JB avec palmarès à la une ; devis.
- Styles : `academie.css` (haut de page, palmarès) et `groupes.css` (le reste).
- Page Contact : cadre de devis de groupe pour les sujets Entreprise et Colonie (`contact-form.js`).
- Base : aucune clé `karting-groupes__` ; les deux lignes `karting-entreprise__` (diplôme, texte sur les stages enfants) ne s'affichent plus, faute d'élément.
- FAQ : dix questions, tag `groupes` en base (éditables dans le tableau de bord), filet dans le HTML. Avis : bloc Google de l'Académie (règle karting).
- Attend : le mot d'une animatrice de colonie (chez Yoan), l'avis de JB sur la page publiée.
- Attend : le mot d'une animatrice de colonie (chez Yoan), l'avis de JB sur la page publiée.

## Mise à jour du 11 décembre 2026, référencement Google (D-249)

- 26 anciennes adresses du WordPress partent en 301 vers l'Académie, le Palmarès, Groupes ou l'accueil. Les pages de voitures et les articles de pilotage restent en 302 vers l'ancien site, intacts.
- Grands titres : « JB Emeric / École de karting, enfants et adultes » et « L'Académie JB EMERIC / Stages de karting dès 7 ans », verrouillés (`data-jbe-verrou`).
- `netlify.toml` : `pretty_urls = false`, noindex sur 16 adresses courtes, `dates-html.js` dans la construction de production. **À vérifier en ligne après la mise en ligne** : liens des pages en `.html`, en-tête noindex sur `/coaching`, cartes de dates présentes dans le HTML servi.
- Menu et pied de page : plus aucun lien vers une page masquée (12 par page avant).
- Saut de l'Académie au chargement sur téléphone lent : 0,097 ramené à 0,022.
- Photos des dates déjà en ligne : lourdes (1240 × 1753), seules les nouvelles sont réduites.
- En attente de JB : circuits karting et prix (Trets ?), réponses FAQ (licence, pluie, âge adulte, combinaison).

## Mise à jour du 11 décembre 2026, anciens contenus (D-251)

- Table `docs` : 47 articles de l'ancien blog unblog, rubrique `archives`, 18 visibles. Filtre « Archives » sur le Paddock et la page de tous les articles ; étiquette sur la page d'un article.
- Forum : les 29 sujets d'avril 2026 cachés, forum vide.
- Vérifié avec la vraie base dans un navigateur : article affiché (titre, date de 2016, étiquette, paragraphes), filtre Archives (18).

## Mise à jour du 11 décembre 2026, page d'article (D-254)

- Articles à leur propre adresse `/paddock/articles/<adresse>` ; page `paddock/article.html` refaite avec `assets/css/article.css` et `assets/js/article.js` ; cartes du Paddock et de la page de tous les articles pointent vers ces adresses.
- Vérifié dans un navigateur (réécriture simulée, le serveur local ne lit pas `_redirects`) : article lu dans le chemin, adresse canonique, sommaire, vidéo, « À lire aussi », données Google, ancienne forme en `#`. Contrôle négatif fait : sans la lecture du chemin, pas d'article.
- L'audit range les classes de mise en forme des articles (`.art-retenir`, `.art-cta`…) en sélecteurs morts : elles vivent dans les textes en base, qu'il ne lit pas (docs/07, 2.3).
- Base : « Le rallye de Monte Carlo » (caché) ; paragraphes rétablis dans trois anciens articles ; pilote caché.

## Mise à jour du 11 décembre 2026 au soir, articles réécrits (D-256)

- Table `docs`, articles : 27 visibles, tous dans la nouvelle mise en forme sauf « Sessions à Brignoles » (deux lignes, attend JB). 7 réécrits cachés pour la relecture de JB (circuits automobiles, le sport auto pour tous, Nogaro 2024, perfectionnement au Paul Ricard, drift, Isola 2000, Monte-Carlo). Anciennes versions gardées cachées sous `<adresse>-version-2018`. Les 47 archives unblog sont cachées ; le filtre « Archives » est retiré.
- `_redirects` : 301 des sources fusionnées (Sainte-Baume, douze archives, sorties circuits 2018, du simulateur à l'auto, du kart à l'auto).
- Assistant de JB : table `articles` et outil `lire_ligne`, testés sur base simulée ; **en ligne seulement après la prochaine mise en ligne sur main**.
- Vérifié en ligne sur le site d'essai : les articles des lots 1 à 5 (titre, images, bloc des offres, redirections). Les miniatures YouTube ne se chargent pas depuis le conteneur (hôte refusé), pas une panne.
- Reste : plan du site (`outil-dev/plan-du-site.js`) sans les articles ; anciennes adresses du WordPress (`jbemeric.com/<article>/`, 302 vers l'ancien site) à renvoyer vers les nouvelles.

