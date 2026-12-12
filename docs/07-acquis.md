# Acquis et pièges

**Établi le** : 8 août 2026, à la demande de Yoan.
**À lire au début de chaque session, avant de vérifier quoi que ce soit.**

---

## 1. Pourquoi ce fichier existe

Mot de Yoan, 8 août :

> « On perd un temps fou à tout corriger et à faire des choses cachées. On fait 95 % de correction, 5 % de visible sur le site, c'est pas normal. Et le pire c'est qu'une nouvelle session te ferait sûrement re-re-revérifier des trucs inutiles. »

Il a raison sur les deux points. Ce fichier attaque le second, qui est le seul que la documentation puisse résoudre. Le premier est traité en section 6.

**Ce fichier ne contient que ce qu'un outil ne peut pas contenir.** Tout ce qui est mesurable est mesuré par `node outil-dev/audit/audit.js`, et ne doit jamais être recopié ici : un document se périme, un audit se recalcule. Voir D-024.

---

## 2. Les pièges d'instrument, tous payés comptant

**C'est la section la plus importante du fichier.** Sur trois jours, presque toutes les fausses conclusions sont venues d'un instrument fabriqué sur le moment, jamais du site. Chacun de ces pièges a coûté un aller-retour complet : une conclusion fausse, une correction inutile, puis la découverte de l'erreur.

### 2.1 La règle du contrôle négatif

**Avant de croire un « identique », un « aucune faute » ou un « zéro occurrence », introduire volontairement le défaut et vérifier que l'instrument le voit.**

Une comparaison qui ne sait pas voir une différence dira toujours « identique ». Une règle qui ne signale jamais rien est indiscernable d'une règle correcte. Cette vérification prend trente secondes et a démasqué quatre faux résultats le 7 août.

### 2.2 Les captures d'écran mentent de trois façons

Détail complet dans `docs/03-technique.md` section 6bis. En résumé :

| Piège | Effet |
|---|---|
| Sans `--no-proxy-server` | `localhost` part dans le proxy et la page revient d'un cache |
| Fenêtre très haute, `1300x7000` | le PNG est identique quoi qu'on change dans le CSS |
| URL avec ancre, `page.html#section` | trois exécutions donnent trois empreintes différentes |
| Page rendue en JavaScript | `palmares.html` n'est jamais reproductible, la comparaison est sans valeur |

**Corollaire** : pour prouver qu'une règle CSS est morte, chercher ses classes dans le HTML et le JS des pages qui chargent la feuille. C'est déterministe, instantané, et ne dépend d'aucun navigateur. Le pixel ne sert qu'à corroborer.

### 2.3 Les analyses statiques ratent tout ce qui est construit à l'exécution

Quatre fois le même piège, sous quatre habillages.

- **Le balisage venu d'une autre page.** `sync-mirror.js` injecte des sections d'`academie.html` et `coaching.html` dans `index.html`. Résultat avant correction : 114 sélecteurs d'`index.css` sur 286 déclarés morts, alors qu'ils habillent la page d'accueil.
- **La classe construite par concaténation.** `palmares.js` écrit `class="pal-year pal-year--heavy' + (isHL ? ' pal-year--highlight' : '')`. Lire le préfixe littéral seul ratait 107 sélecteurs sur 332.
- **Les balises fabriquées en JS.** `palmares.html` ne contient aucun `<a>` écrit à la main.
- **Les chemins d'images écrits dans du code.** `track-render.js` réclamait trois fichiers absents, dont l'image de repli. La règle des liens ne lisait que le HTML.
- **Les ancres construites en JavaScript.** La règle `liens` lisait `sansScripts`, donc le HTML privé de ses balises script. Le menu et le miroir de l'accueil pointaient sur cinq ancres inexistantes, invisibles pendant des mois.

### 2.4 Le mode de parsing change le verdict

`node --check` sur un fichier `.js` **a validé** un `admin.js` qui contenait sept chaînes cassées. Les mêmes octets copiés dans un `.mjs` échouent immédiatement. Le fichier étant chargé en `type="module"`, le tableau de bord admin ne fonctionnait pas du tout.

**Règle** : un script chargé quelque part en `type="module"` se vérifie en tant que module. La règle d'audit le fait maintenant, en lisant le mode dans les pages.

### 2.5 L'outil qui se compte lui-même

La règle des tirets cadratins contenait le caractère qu'elle traque. La règle de référencement contient le mot « PACA ». La règle des images citait des noms de fichiers en commentaire et les déclarait donc employés. La règle du ton IA signalait la documentation qui la décrit.

**Règle** : écrire le motif par son code Unicode, ou exclure `outil-dev/audit/` du corpus, ou retirer les exemples cités entre guillemets.

### 2.6 Le champ « où » d'une anomalie doit être un chemin de page

C'est lui qui range l'anomalie dans le périmètre ou dehors. Un libellé libre ou un chemin d'image la classe hors périmètre, donc masquée par défaut, et la règle passe inaperçue au moment précis où elle sert. Rencontré deux fois, dans `renommages` puis dans `images`.

### 2.7 Les pièges de recherche textuelle

- `grep -w` traite le tiret comme une frontière : `prix-item` matche dans `oc-prix-item`. A produit une fausse alerte le 7 août.
- `src="([^"?]+)"` pour couper un `?v=21` fait rater la balise entière. `palmares.js` et cinq autres fichiers n'étaient pas lus, et une vérification a répondu « aucune classe présente » sans avoir ouvert le fichier qui les contient toutes.
- Chercher un nom de fichier dans tout le HTML tombe sur les commentaires. `<!-- Chargé par sync-mirror.js -->` signalait un faux désordre de chargement.
- Un `grep` qui inclut `old/` produit des alertes sur une archive assumée.

### 2.8 Une valeur inventée passe tous les contrôles

Le 8 août, en écrivant un message de repli sur la page Événements, j'ai inventé un numéro de téléphone. Le 06 08 33 10 76 n'appartient à personne dans ce projet. Il a passé l'audit, la fumée et les parcours sans qu'aucun ne bronche : c'est un lien `tel:` parfaitement valide vers un numéro parfaitement syntaxique.

Aucun de ces outils ne pouvait le voir. Ils vérifient des formes, pas des faits. Seule une lecture manuelle l'a attrapé, par hasard, en comptant les numéros du site.

**Règle** : toute donnée du monde réel écrite dans le code (numéro, adresse, prix, date, nom de circuit) se recopie depuis une source du dépôt, jamais depuis la mémoire. Si elle n'existe nulle part dans le dépôt, c'est une question pour Yoan, pas une valeur à choisir.

`outil-dev/audit/regles/contacts.js` ferme le cas des coordonnées. Les autres catégories restent ouvertes.

### 2.9bis Un profil de navigateur reutilise sert la page d'avant

Le 8 août, trois essais de suite ont montré l'ancien comportement du formulaire de contact **après** sa correction. Le script se chargeait, le formulaire était trouvé, et la page se rechargeait quand même.

C'était le `--user-data-dir` fixe d'un banc d'essai bricolé, qui servait la page mise en cache au premier essai. Il s'en est fallu de peu que je conclue à une correction sans effet et que je reparte casser autre chose.

**Règle** : tout banc d'essai jetable crée son profil avec `mkdtemp`, comme le font `parcours.js` et `fumee.js`, et coupe le cache par `Network.setCacheDisabled`. C'est le même piège que la section 2.2 sur les captures d'écran, sous un autre déguisement.

### 2.8bis Un banc qui fait le travail a la place du code ne mesure que lui-meme

Le 9 août, le contrôle négatif de la FAQ n'a rien vu. J'ai retiré le filtre par tag de `faq.js`, et le parcours est resté vert.

Le banc remplaçait la réponse de Supabase **en filtrant déjà** selon la requête. Il testait donc son propre filtre, pas celui de la page. En rendant tout, sans trier, le contrôle négatif échoue correctement et nomme la question intruse.

**Règle** : un banc d'essai rend des données brutes. Dès qu'il applique la logique qu'il est censé éprouver, il valide n'importe quel code, y compris du code absent.

### 2.8ter `git checkout` n'annule pas un contrôle négatif, il annule la journée

Le 9 août, pour éprouver un parcours, j'ai vidé le bloc d'avis de `academie.html`, puis remis le fichier d'aplomb avec `git checkout academie.html`. Le contrôle négatif a bien échoué, comme voulu. Mais le fichier portait aussi le travail non commité de la matinée, et `checkout` l'a emporté avec le défaut. Le parcours suivant est passé au rouge sans que la cause soit visible dans le diff.

**Règle** : avant d'abîmer volontairement un fichier, en faire une copie dans le scratchpad et restaurer depuis cette copie. `git checkout` ne connaît que le dernier commit, il ne sait pas distinguer le défaut qu'on vient d'introduire du travail qu'on vient d'écrire. La même précaution appliquée à `avis.js` le même jour a fonctionné sans incident.

### 2.9 Un outil doit distinguer « c'est cassé » de « je n'ai pas pu voir »

Deux parcours ont annoncé « aucune date affichée » sur la page Événements. Le site n'y était pour rien : le poste ne joignait plus Supabase ni jsdelivr. Un outil qui confond les deux ment dans les deux sens, et c'est le sens favorable qu'on croit.

**Règle** : un contrôle qui dépend d'une ressource extérieure vérifie d'abord qu'elle répond, et se déclare non concluant sinon. Jamais en échec, jamais en succès. Implémenté par le champ `besoinBase` de `parcours.js`.

### 2.10 Un test de syntaxe ne dit pas quel code s'exécute

`admin.js` définissait deux fois `loadEvents`, deux fois `deleteEvent` et deux fois `deleteThread`. Le fichier compilait. L'audit le déclarait valide, y compris en mode module. Rien n'indiquait que la moitié de ce code était mort, ni surtout **laquelle**.

Dans un module ES, une déclaration `function f()` et une affectation `window.f =` ne se recouvrent pas : le code du module appelle la première, le HTML appelle la seconde. Les deux vivaient, sur deux tableaux différents, et se contredisaient.

**Règle** : avant de corriger une fonction, chercher si son nom est défini plusieurs fois dans le fichier. Une ligne suffit :

```
grep -c "^function f\|^window\.f =\|^const f =" fichier.js
```

### 2.11 Construire avant d'avoir vérifié de quoi on parle

Le 9 août, Yoan a écrit « tu recommences à envoyer sur Notify sans me demander, sauf que ça coûte cher ». J'ai lu « notifications vers son téléphone », et j'ai écrit un compteur de notifications complet, testé, documenté et poussé. Il parlait de l'hébergement Netlify et du coût des constructions déclenchées par chaque push.

Vingt minutes de travail, deux fichiers créés puis supprimés, un commit et une publication pour rien. La publication est le comble : elle a consommé précisément la ressource dont il parlait.

Le signe était pourtant là. Le dépôt ne contenait **pas une ligne de code de notification**. J'avais fait la recherche, j'avais vu le résultat vide, et au lieu d'en conclure que je m'étais trompé de sujet, j'ai conclu que la cause devait être ailleurs et j'ai continué.

**Règle** : quand une demande porte sur quelque chose dont le dépôt ne montre aucune trace, l'absence de trace est la réponse, pas un obstacle à contourner. Une question d'une ligne coûte moins qu'un chantier entier.

**Second signe, plus fiable encore** : le nombre. Yoan a dit « 300 ». Le plafond gratuit de Netlify se compte en minutes de construction par mois, et il vaut 300. Un chiffre qui colle exactement à un plafond connu du projet désigne le sujet mieux qu'un mot mal orthographié.

### 2.12 Une étiquette sûre mais fausse cache une ligne, un « à vérifier » ne coûte qu'un coup d'œil

Le 10 août, la veille classait les dates par mots-clés du titre. « Mitjet Academy » tombait dans « stage » parce qu'il contient « academy ». Mitjet est autant un nom de série qu'un nom d'école, et les pages d'événement du circuit n'ont aucune description qui permettrait de trancher.

Conséquence si le classement se trompe : la date disparaît dès que JB coche « trackday, voiture perso ». Elle ne revient jamais, et personne ne saura qu'elle a existé.

**Règle** : un classement automatique qui alimente un filtre doit préférer « à juger » au doute résolu par une supposition. Le coût des deux erreurs n'est pas le même. Un « à juger » se lit en une seconde puisque la donnée d'origine reste affichée à côté ; une étiquette confiante et fausse masque, et le masquage ne se voit pas.

Corollaire : le libellé d'un filtre doit dire ce qui change pour l'utilisateur, pas reprendre le vocabulaire de la source. « Roulage libre » était le mot du circuit, exact et inutile. « Trackday, voiture perso » et « Stage, voiture du circuit » disent qui fournit la voiture, qui est la seule chose que JB a besoin de savoir.

### 2.13 Chercher la norme avant d'écrire un parseur

Le 10 août, j'ai écrit un parseur propre à Wix puis un autre propre à Lédenon. Les pages d'événement du premier publiaient du `schema.org/Event`, la norme que Google impose à tout site qui veut apparaître dans ses résultats d'événements. Tout ce que j'extrayais à coups d'expressions régulières était déjà là, en JSON structuré.

**Règle** : avant d'écrire une lecture propre à un site, chercher ce qu'il publie de normalisé. Trois marqueurs à tester, une requête suffit : `application/ld+json`, `text/calendar` ou un `.ics`, un flux `rss+xml`. La lecture normalisée sert ensuite pour tous les sites, et un site de plus ne coûte rien.

**Et l'inverse est vrai** : la même mesure a montré que l'agenda du Var et tout le site de Lédenon ne publient rien de standard. Un cas particulier reste donc nécessaire, en secours. Ce qu'il faut refuser, ce n'est pas le cas particulier, c'est qu'il soit le chemin principal.

### 2.14 Dans une expression régulière Postgres, le premier quantificateur commande

`<script[^>]*application/ld\+json[^>]*>(.*?)</script>` capturait jusqu'à la fin du document. En ARE, **si le premier quantificateur est gourmand, tout le motif le devient**, et le `.*?` qui suit cesse d'être paresseux.

**Règle** : pour extraire un bloc délimité, découper avec `string_to_array` et `position` plutôt que de confier les deux bornes à une seule expression. C'est plus long à écrire et impossible à se faire piéger.

### 2.15 Un `element.click()` réussit sur un élément caché, donc il ne prouve plus rien

Les parcours qui cochaient les cases de filtre ont continué à passer, sans une ligne modifiée, le jour où ces cases sont passées dans un panneau replié en `display:none`. Le protocole DevTools déclenche le gestionnaire sans se soucier de ce qui est à l'écran.

**Conséquence** : un parcours vert ne dit plus qu'un humain peut faire le geste, il dit seulement que le gestionnaire existe. Dès qu'un élément peut être caché, le vérifier explicitement. `offsetParent` vaut `null` quand l'élément ou l'un de ses parents est en `display:none` ; c'est le test le plus court qui distingue les deux.

### 2.16 Un contrôle négatif sur du code redondant ne prouve rien, il le révèle

Pour prouver que le panneau déplié survit au redessin, j'ai retiré la ligne qui le rouvrait. Les parcours sont restés verts. La conclusion n'était pas « le test est mauvais » mais « cette ligne ne servait à rien » : la classe était déjà posée par la fonction qui construit le HTML. Ligne supprimée, contrôle refait au bon endroit, et là il a mordu.

**Règle** : quand un contrôle négatif ne casse rien, chercher d'abord si le code retiré était mort. C'est la troisième fois. Voir aussi 2.3 sur les no-ops.

### 2.17 Une page locale ne montre jamais ce que voit le visiteur, il faut rejouer la base

Le 9 octobre 2026, en rejouant la base dans un navigateur, trois textes sont apparus au mauvais endroit, en ligne depuis des semaines : « 01 de compétition » dans le titre du palmarès de l'Académie, la description du parcours adulte sur la voie Karting enfant, un ancien « Karting, coaching, stages en voiture » sous le titre de l'accueil. Aucun outil ne pouvait les voir, puisque le rendu local montre le HTML et que l'audit ne lit pas la base.

**La façon de rejouer la base dans ce bac à sable**, où jsdelivr et Supabase sont bloqués : `outil-dev/visiteur.js`, un banc playwright qui remplace le module supabase-js de jsdelivr par un faux client rendant un instantané de la base tel quel, et qui répond aux requêtes REST de `faq.js`, `avis.js` et `index-sb.js` en appliquant les filtres de l'URL. Le live-editor, lui, tourne pour de vrai. Le banc compare ensuite chaque élément à son `data-orig` et liste ce que la base a remplacé.

**La cause des trois dérives** : `_legacyTextSanity` acceptait un ancien contenu, rangé sous un numéro d'ordre, dès qu'un seul mot était commun, cherché comme morceau de mot (« enfant » dans « enfants »), et laissait passer sans condition tout texte court (« 01 » sur « 40 ans »). Règle actuelle : mots entiers, 40 % de mots communs, textes courts de longueur voisine. Le contrôle négatif est l'état d'avant : le même banc voyait les trois dérives.

**Règle** : toute conclusion sur ce qu'affiche une page qui porte du contenu en base passe par ce rejeu, jamais par une capture locale seule.

**Avant de réécrire un texte de la page**, lire dans `rapport.json` du banc (champ `logs`) les lignes « Legacy text rejected (drift?) : clé → chemin ». Elles disent sur quel élément chaque ancien contenu tombe par sa position, et qu'il est refusé. Le 11 octobre, `karting__jbe-u-31` (« On filme chaque session… ») tombait sur l'accroche de l'étape 3, et non sur l'étape 2 qu'il décrit : la réécriture de l'étape 2 était sans risque, celle de l'étape 3 aussi tant que les deux textes ne se ressemblent pas. Repasser le banc après coup : la liste des remplacements doit rester la même.

### 2.18 La description d'image enregistrée en base n'est pas fiable

La colonne `alt_text` de `site_content` est remplie par la fenêtre d'envoi du live-editor : titre de la section suivi de « JB EMERIC », ou description de la photo précédente recopiée quand JB change d'image. Relevé du 11 octobre : sur 11 lignes du périmètre, une seule décrit sa photo. Le live-editor ne la lit pas, et c'est heureux. Ne pas la brancher avant d'avoir réécrit les descriptions (D-203).

### 2.19 Un instantané recopié à la main perd les espaces insécables

L'instantané de la base du 9 octobre (`visiteur.js --base`) avait été recopié depuis la sortie de l'outil MCP : quatre textes y avaient perdu leurs espaces insécables (« 40 ans », « Jb emeric »). Sans effet sur le banc visiteur, mais un filet de secours recuit depuis lui aurait été faux. **Avant d'écrire quoi que ce soit à partir d'un instantané**, comparer son empreinte à celle de la base : `select md5(string_agg(id || '|' || content || '|' || coalesce(media_type,''), '#' order by id)) from site_content`, et la même chaîne en Node, lignes triées par octets. Pour réparer une ligne, la lire en hexadécimal (`encode(convert_to(content,'UTF8'),'hex')`), jamais en texte.

**Faire tourner `build-cache.js` dans ce bac à sable**, où Supabase ne répond pas : précharger un module qui remplace `https.get` et rend les lignes de l'instantané (`node -r <stub> outil-dev/build-cache.js`). Le script tourne alors tel quel, regroupement et alias de pages compris, au lieu d'être réécrit à la main.


### 2.20 Un banc qui n'atteint pas la page rend zéro faute

Le 5 novembre 2026, le banc de contraste a rendu zéro défaut sur le palmarès et les pages de groupe : le serveur local s'était arrêté, chaque page affichait « This site can't be reached », et une page d'erreur n'a aucun texte pâle. Le relevé des titres l'a trahi. **Avant de croire un zéro, regarder un champ qui prouve que la page a chargé** (le h1, le nombre d'éléments mesurés), et relancer `node outil-dev/dev-server.js` : il s'arrête entre deux sessions.

### 2.21 L'audit lit routes.js ligne par ligne

`contexte.js` prend pour une route toute ligne de `routes.js` de la forme `cle: '/chemin'`, où qu'elle soit dans le fichier. Le 29 novembre 2026, un tableau `{ paddock: '/blog/' }` des adresses de l'ancien site a écrasé la vraie route du Paddock : quatre fausses fautes « pointe vers blog/ ». **Règle** : dans `routes.js`, tout objet qui n'est pas la table des routes s'écrit avec des clés entre guillemets.

---

### 2.22 Netlify facture les mises en ligne de main, pas les pushes

300 crédits par cycle sur l'offre gratuite, 15 par mise en ligne en production. Les pushes de branche sont gratuits. Le compteur ne garde que `origin/main` : en enregistrant les pushes de branche, il se modifiait lui-même à chaque push (D-225).

### 2.23 Une équipe Netlify payante protège ses nouveaux projets

Un projet créé dans `Yoemr's team` naît avec « SSO team login » sur tous les déploiements, production comprise : le public tombe sur une page de connexion Netlify. Réglage à ramener sur « non_production » (fait pour `jbemeric-site` le 3 décembre).

### 2.24 WordPress : wp-config.php prime sur Réglages > Général

Les constantes `WP_HOME` et `WP_SITEURL` de `wp-config.php` écrasent les options en base. Pour changer l'adresse de l'ancien site, passer par WP-CLI (`wp config set`). Le compte WordPress de Yoan n'est pas administrateur.

### 2.25 Plesk ne réémet pas un certificat sans le domaine principal

Le formulaire Let's Encrypt de l'abonnement `jbemeric.com` grise son bouton si ni `jbemeric.com` ni la case www ne sont cochés. Depuis la bascule, ces deux noms pointent sur Netlify : le renouvellement automatique du certificat de la messagerie échouera (fin le 3 mars 2027). Voir la fiche de migration, section 15.

### 2.26 Netlify : CONTEXT n'existe pas dans une fonction

`CONTEXT` (production, branch-deploy, deploy-preview) n'est donné qu'à la construction. Une fonction qui le lit à l'exécution le trouve vide. `outil-dev/contexte.js` l'écrit dans `netlify/functions/_contexte.json` à chaque construction ; les fonctions lisent ce fichier.

### 2.27 ChatGPT : plus de GPT personnalisés après le 11 décembre 2026

OpenAI retire les GPT personnalisés et leurs actions (schéma OpenAPI). L'assistant de JB passe par un serveur MCP (`netlify/functions/mcp.js`), qui n'accepte que OAuth ou aucune authentification côté ChatGPT : la clé est dans l'adresse.

### 2.28 Les parcours de la gestion dépendaient du réseau

La page de gestion charge `supabase-js` depuis cdn.jsdelivr.net pour vérifier la session. Tant que ce serveur était bloqué, l'import échouait, et les parcours simulaient la session. Le jour où il est devenu joignable (4 décembre 2026), la page partait vers la connexion et cinq parcours échouaient, avant comme après la modification en cours (contrôle fait sur la version précédente). `parcours.js` bloque maintenant ce serveur lui-même pour ces parcours.

### 2.29 Les accès directs de Claude Code (4 décembre 2026)

Demande de Yoan : que Claude accède aux services sans lui. Les clés sont des « network secrets » de l'environnement cloud (formulaire sécurisé, Yoan colle la valeur, Claude ne la voit jamais, le relais l'ajoute aux requêtes vers l'hôte).
- **WordPress** (`ancien.jbemeric.com`, identifiant `jbemeric`, mot de passe d'application « Claude Code ») : marche, vérifié par `/wp-json/wp/v2/users/me` (administrateur).
- **Plesk** (`serveur.jbemeric.com`, en-tête `X-API-Key`, clé « Claude Code » de `plesk bin secret_key`) : marche, vérifié par `/api/v2/server`. Le relais n'accepte pas le port 8443, mais **l'API répond aussi sur le port 443** de `serveur.jbemeric.com`. Piège payé : deux clés mal copiées d'abord ; le 401 portait l'en-tête `X-Proxy-Error: upstream auth failed`, preuve que le refus venait de Plesk et non du réseau. Cette clé donne les pleins pouvoirs sur le serveur.
- **Search Console** : propriété « Domaine jbemeric.com » (compte yoan.emeric@gmail.com), validée le 11 décembre 2026 par un TXT à la racine de la zone OVH, `google-site-verification=-HSAkW3mNGOHbAnAMgPLfP2k51wtsxK5JluPNVD7SFM`. **Ne jamais le supprimer** : la validation serait perdue.
- **WP-CLI sur l'ancien WordPress** passe par Plesk : `POST /api/v2/cli/extension/call` avec `{"params":["--call","wp-toolkit","--wp-cli","-instance-id","8","--","option","get","blog_public"]}`. L'instance 8 est ancien.jbemeric.com (`--call wp-toolkit --list`). Vérifié le 11 décembre 2026.
- **Assistant du site** (`jbemeric.com/api/assistant/…`, `Authorization: Bearer`, valeur de production de `ASSISTANT_CLE`) : marche, vérifié le 4 décembre par `/pages` et `/tableau/messages`. Première clé collée refusée (401) : ce n'était pas la valeur de production.
- **OVH** : compte de service « Claude Code » (`EU.1c6a1fee9fd6d1d8`, client OAuth2, créé le 4 décembre depuis l'espace client, Identités > Compte de service) et politique IAM `claude-code-jbemeric` : actions `domain:apiovh:*` et `dnsZone:apiovh:*` sur le domaine et la zone DNS jbemeric.com seulement (jbemeric.fr exclu). Le secret est chez Yoan. **Piège payé** : le point de jeton `www.ovh.com/auth/oauth2/token` n'accepte l'identifiant et le secret que dans le corps de la demande (`invalid_request` avec l'en-tête Basic, même avec un faux secret dans le corps) ; un network secret ne peut donc pas servir. Voie retenue (accord de Yoan) : le relais `netlify/functions/ovh.js`, adresse `/api/ovh/domain/…`, qui garde le secret (`OVH_CLIENT_ID`, `OVH_SECRET`, `OVH_RELAIS_CLE`, cette dernière distincte de la clé de l'assistant de JB) et refuse tout chemin hors du domaine et de la zone jbemeric.com. Une variable secrète Netlify ne peut pas avoir « la même valeur pour tous les contextes » : elle est saisie contexte par contexte, et n'est lue qu'au déploiement suivant. **Marche**, vérifié le 4 décembre : lecture de la zone et de ses enregistrements, `/me` et `jbemeric.fr` refusés (403). La clé est un network secret de l'hôte `essai--jbemeric-site.netlify.app` : le relais y ajoute `Authorization` à toute requête vers le site d'essai, donc un essai de l'assistant sur le site d'essai avec sa propre clé dans l'en-tête est écrasé (passer par l'adresse MCP, clé dans le chemin, ou par jbemeric.com).
- **Brevo** : attend JB.
- Déjà directs : Supabase et Netlify (connecteurs), Gmail de Yoan (connecteur).

### 2.30 Les parcours sans serveur local : 18 faux échecs

`node outil-dev/parcours.js` ne démarre pas le serveur : sans `node outil-dev/dev-server.js` lancé avant, les pages ne se chargent pas et 18 parcours échouent (« JBE is not defined », « Cannot read properties of null »), avant comme après n'importe quelle modification. Premier réflexe devant une pluie d'échecs : `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/`. Autre piège payé le même jour : une erreur levée dans un `setTimeout` d'une action laisse la promesse sans réponse et le parcours bloqué indéfiniment ; les étapes du parcours Messages cliquent par une fonction qui tolère un bouton absent.

### 2.31 `return promesse` dans un `try` ne rattrape rien

Dans `assistant.js`, chaque action était renvoyée par `return action()` à l'intérieur d'un `try`. Une promesse renvoyée sans `await` sort du `try` avant d'échouer : l'erreur partait brute (trace Node, 502) au lieu du message « Échec : … ». Vu le 4 décembre sur la lecture PayPal. Toutes les routes portent maintenant `return await`.

### 2.32 PayPal : la lecture de l'historique demande une permission à part

`/v1/reporting/transactions` répond 403 « insufficient permissions » tant que l'application PayPal n'a pas la case « Transaction search » cochée (developer.paypal.com, Apps & Credentials, l'application, Features). Une case par application : sandbox et live séparément.

### 2.33 La clé Brevo du site ne sait qu'envoyer

`BREVO_API_KEY` (Netlify) répond `permission_denied` sur `account` et `webhooks` (5 décembre 2026, par `netlify/functions/brevo.js`) : c'est une clé restreinte. Lire le compte ou créer le webhook de réception demande une autre clé, créée depuis le compte Brevo de JB.

### 2.34 Le code de confirmation ne doit pas sceller une heure

L'assistant scelle la modification demandée dans le code de confirmation. Une heure ajoutée par le site (`valide_le`, `maj_le`) change entre la demande et le « oui » : le code ne correspondrait jamais. `modifier()` scelle la décision sans ces deux colonnes. Vérifié le 5 décembre : faux code et code détourné refusés, bon code appliqué, puis annulé.

### 2.35 L'écran dans ChatGPT : `window.openai` peut arriver après le script

Un écran qui lit `window.openai` une seule fois, au démarrage, reste sur « Chargement… » si ChatGPT pose l'objet après coup (vu le 6 décembre 2026 en le simulant). `_ecran-html.js` le relit à chaque événement `openai:set_globals` et à chaque clic. Pour le tester hors de ChatGPT : servir la page par une adresse (`page.route` puis `goto`) ; avec `setContent`, les scripts d'initialisation de Playwright ne s'appliquent pas et le faux ChatGPT n'existe pas.

### 2.36 Ce que le modèle ne doit pas pouvoir faire passe par `_meta`

Le texte et `structuredContent` d'un résultat d'outil sont lus par le modèle ; le `_meta` du résultat ne l'est pas, seul l'écran le reçoit (`toolResponseMetadata`). Le jeton des gestes de l'écran y est rangé. Un outil réservé à l'écran se déclare avec `_meta.ui.visibility: ["app"]`, et ne doit figurer ni dans `actions_disponibles` ni dans `faire_action`, qui ouvriraient une porte de côté au modèle.

### 2.37 Un écran MCP Apps doit se présenter à ChatGPT

Le 6 décembre 2026, dans le vrai ChatGPT de JB, l'écran du site affichait « Cette application n'a pas répondu à temps », alors qu'il marchait avec un faux ChatGPT qui fournissait `window.openai`. Pour une ressource `text/html;profile=mcp-app`, la norme MCP Apps (SEP-1865) veut que l'écran envoie `ui/initialize` par `window.parent.postMessage`, puis `ui/notifications/initialized` ; ChatGPT ne lui envoie rien avant. `_pont-ecran.js` le fait pour les deux écrans, et passe par la norme (`tools/call`, `ui/message`, `ui/open-link`, `ui/request-display-mode`) quand `window.openai` manque. Test : un faux ChatGPT qui ne parle que la norme ; sans la présentation, l'écran reste vide (contrôle négatif fait).

### 2.38 Un filtre PostgREST ne compare pas deux colonnes

`solde=eq.montant` compare la colonne à la chaîne « montant », pas à l'autre colonne. Pour une condition entre colonnes : lire la ligne, puis filtrer sur la valeur lue, ou passer par une fonction SQL (`code_debiter`, qui débite un code d'un seul geste et refuse si le solde ne suffit pas ; essayée en base le 9 décembre dans un bloc annulé : 60 accepté, 60 refusé, 40 accepté, code « utilise »).

### 2.39 Tester un geste qui dépend du jour

Le bouton de clôture n'apparaît que pour un stage passé ; les stages du banc d'essai sont en 2099. Le parcours remplace `Date` le temps du test (« aujourd'hui » au 1er décembre 2099) puis la remet. Contrôle négatif fait : bouton retiré, le parcours échoue.

### 2.40 Les liens des mails passent par le serveur de suivi de Brevo

Brevo remplace chaque lien d'un mail par une adresse de son serveur de suivi des clics, qui redirige ensuite. Ce serveur n'est pas joignable depuis l'environnement de Claude (refus du proxy) : un lien de mail ne se teste pas ici, Yoan le touche. Un jeton passé après un `#` risque de ne pas survivre à la redirection : il passe dans l'adresse (`?lien=`). Vérifié le 10 décembre sur le site d'essai, par Yoan : la connexion à Mon compte marche.

### 2.41 Le premier lien de connexion menait à l'ancien WordPress

Sur le site d'essai, la variable `URL_SITE` vaut `ancien.jbemeric.com` : le premier mail de connexion y menait (page introuvable). `compte.js` prend désormais l'adresse du site qui reçoit la demande (jbemeric.com ou un site `*--jbemeric-site.netlify.app`). Reste à vérifier la valeur de `URL_SITE` en production : `_emails.js` s'en sert pour le logo et les liens de tous les mails.

### 2.42 Une fonction planifiée ne s'appelle pas par son adresse, même sur le site d'essai

`/.netlify/functions/resume-quotidien` répond 403 sur `essai--jbemeric-site.netlify.app` : Netlify refuse l'appel direct d'une fonction planifiée, et ne la lance pas hors production. Pour l'essayer, une petite fonction HTTP muette en production (`mails-familles-essai.js`, sur le modèle de `dates-essai.js`) appelle la même logique. Constaté le 11 décembre 2026.

### 2.43 Le site d'essai suit la branche `essai`, pas `espace-compte`

Seul `essai--jbemeric-site.netlify.app` est joignable depuis l'environnement de Claude (`espace-compte--…` refusé par le relais). Pour essayer un travail de `espace-compte`, le fusionner dans `essai` et pousser `essai` (gratuit).

### 2.42 Un faux identifiant qui en contient un autre

Banc du forum, 11 décembre 2026 : la fausse base reconnaissait le sujet par `url.includes('aaaaaaaa')`, et l'identifiant « inconnu » `bbbbbbbb-aaaa-…-aaaaaaaaaaaa` le contenait. Le cas « sujet absent » passait pour présent. Comparer l'identifiant entier (`endsWith('eq.' + id)`).

### 2.37 Une branche de page porte le travail des autres

La consigne de montrer son travail par `git merge origin/essai` fait entrer dans la branche d'une page tout ce que les autres conversations ont poussé sur l'essai, validé ou non. Le 10 décembre, la branche `claude/page-groupes` portait 31 commits d'avance sur `main`, dont un aperçu provisoire de la page Compétition karting. **Règle** : une mise en ligne se fait depuis une copie de `main` (`git worktree add <dossier> -b <nom> origin/main`), où l'on reporte seulement les fichiers de la page et les retouches communes, puis audit, fumée et parcours dans cette copie.

### 2.38 `hidden` ne cache rien sous un `display` écrit dans l'attribut `style`

Le 10 décembre, le cadre de devis de la page Contact (`<fieldset hidden style="display:flex">`) restait visible : un `display` en ligne l'emporte sur la règle du navigateur pour `[hidden]`. Mettre la mise en page sur un élément intérieur, ou ne jamais donner de `display` en ligne à un élément qu'on masque par `hidden`.

### 2.39 Le parcours « accordéon FAQ, Académie » échoue parfois seul

Vu une fois le 10 décembre, puis vert deux fois de suite sans rien changer, et vert sur `main` intact. Un échec isolé de ce parcours se rejoue avant d'être cru.

### 2.44 Un texte de la base gagne sur le HTML, même après une refonte du titre

Le 11 décembre 2026, le titre de l'Académie a reçu un sous-titre (« Stages de karting dès 7 ans ») dans le HTML. La base gardait « L'ACADÉMIE JB EMERIC » sous la clé du titre : le live-editor l'a reconstruit en « L'ACADÉMIE JB <em>EMERIC</em> », sous-titre perdu. Et réécrire la base tout de suite changeait le site en ligne avant la mise en ligne du HTML. Solution retenue : retirer la ligne de la base quand son contenu est identique au HTML en ligne (rien ne change pour le visiteur), puis vérifier que l'ancienne clé `txt-N` n'est pas reprise à sa place. Pour un texte qui ne doit plus jamais venir de la base : `data-jbe-verrou`.

### 2.45 Un parcours qui comptait des liens cachés

`sous-menu Academie, bureau` comptait `a[href*="karting"]` dans le menu : il trouvait Compétition karting et Groupes, cachés par le style. Le jour où le menu a cessé d'écrire les pages masquées, il a échoué alors que Karting enfant et adulte étaient là. Il compte maintenant les entrées par leur libellé (contrôle négatif fait).

### 2.46 Les redémarrages du conteneur arrêtent le serveur local

Trois fois le 11 décembre, après un redémarrage du processus, `dev-server.js` était arrêté : 45 parcours en échec, un relevé `plan-textes.js` bloqué cinq minutes. Premier réflexe après tout redémarrage : `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/`.

### 2.47 Une requête SQL à plusieurs instructions échoue en entier

Le 11 décembre, une expression régulière invalide (`.{0,900}` dépasse la limite de répétition de Postgres, 255) dans la dernière instruction a annulé les trois mises à jour qui la précédaient, sans le dire autrement que par l'erreur. Après une erreur, revérifier chaque modification de la même requête ; garder les lectures de contrôle dans une requête à part.

### 2.48 ChatGPT ne lit pas une page rendue par JavaScript

L'assistant de JB n'a pu ouvrir aucune page d'article : son outil de lecture web ne fait pas tourner le JavaScript, et le texte des articles vient de la base. Pour lui faire lire un contenu du site, passer par une action de l'assistant (`assistant.js`, `mcp.js`), jamais par un lien.

## 3. Ce qui est vérifié, ne pas revérifier

Établi entre le 4 et le 8 août 2026. Recalculable par l'audit sauf mention contraire.

- **Les 9 pages du périmètre se chargent sans une seule erreur locale.** Mesuré par `node outil-dev/fumee.js`, exceptions JavaScript, console et requêtes en échec.
- **Zéro tiret cadratin** dans le site, dans `site_content` et dans `events.type`.
- **Zéro tournure antithétique** dans le périmètre.
- **Zéro offre morte** dans le texte visible du périmètre et dans la base.
- **Le footer et le menu sont uniques**, injectés par `footer.js` et `nav.js`.
- **Aucun lien cassé, aucune ancre morte, aucune image manquante** dans le périmètre.
- **Tous les scripts compilent**, y compris en mode module.
- **856 lignes de CSS mort ont été retirées** de sept feuilles. Ce qui reste est dans des `@media`, volontairement non traité.

---

- **Un défaut vu chez JB juste après une mise en ligne est d'abord un cache.** Si la page est neuve mais mise en forme comme avant (ex. le 9 décembre : bloc d'avis neuf, styles anciens), le navigateur a gardé les anciens CSS et JS. Corrigé dans `netlify.toml` (revérification à chaque visite). Pour JB sur l'instant : Ctrl + F5.

- **Le crochet de mise en ligne n'existe pas dans un conteneur neuf.** `core.hooksPath` est une réglage local : un conteneur recloné ne l'a pas, et un push vers `main` passe alors sans contrôle. Le 9 décembre, une deuxième mise en ligne du jour est partie ainsi (2 / 1). Parade : lancer `git config core.hooksPath outil-dev/hooks` avant tout push vers `main`, et lire le compteur de début de session.

- **Un nettoyage de CSS se prouve par les styles calculés, pas par une capture.** Une capture pleine page n'est jamais identique deux fois (vidéos tirées au sort, images paresseuses), et les variables CSS sortent dans un ordre variable. Ce qui tient : tirage figé (`Math.random` remplacé), puis comparaison de `getComputedStyle` de chaque élément, propriétés triées par nom. Contrôle négatif fait le 9 décembre (une hauteur changée d'un pixel est vue). Attention, une altération qu'une règle de téléphone écrase n'est pas vue en 390 px : choisir le défaut selon la largeur.

- **Une image ajoutée à une page se pose avec un id.** Le live-editor numérote les images sans id dans l'ordre de la page (`img-1`, `img-2`), et la base range encore des photos de JB sous ces numéros. Une image sans id insérée avant les autres décale tout, et le contrôle des images est large : la photo de JB tombe sur la nouvelle. Avec un id, l'image ne compte pas dans la numérotation (`scanImages`, live-editor.js). Les textes sans id décalent aussi les `txt-N`, mais leur contrôle de ressemblance refuse le mauvais texte. Constaté le 6 novembre 2026 (D-212).

- **Un commit non poussé meurt avec le conteneur.** Le 7 novembre, cinq commits (dashboard karting, retouches de l'Académie) attendaient l'accord de publication ; le conteneur a redémarré, le dépôt a été recloné depuis GitHub, et ils ont disparu. La base Supabase, elle, avait gardé la migration. Tout a été refait le 9 novembre. Parade : ne pas laisser un travail important des heures en local, demander la publication en fin de bloc.
- **Le chemin numéroté du navigateur change avec le conteneur** (`chromium-1194` devenu `chromium-1243`). Les bancs (`parcours.js`, `fumee.js`, `visiteur.js`) passent par le lien stable `/opt/pw-browsers/chromium`.

- **Le mode édition se teste avec `node outil-dev/admin.js`**, et avec `--base=<fichier>` (la table site_content tirée par l'outil MCP en JSON) sur les vrais textes de la base. Aucun autre banc n'ouvre le live-editor en administrateur : ses défauts n'apparaissaient que quand Yoan ou JB tombaient dessus.

- **La boutique se teste avec `node outil-dev/boutique.js`** : les fonctions de paiement contre une fausse base et un faux PayPal, puis la fenêtre dans le navigateur si le serveur local tourne. Les fonctions ne tournent pour de vrai que chez Netlify, avec les clés.

## 4. Ce que l'outillage ne voit pas

**À connaître avant d'annoncer « zéro faute ».**

**L'audit ne voit pas la base de données.** Pendant trois jours il a annoncé zéro tiret cadratin, zéro offre morte et zéro antithèse pendant que Supabase servait les trois aux visiteurs. Onze lignes ont dû être supprimées le 8 août, dont une promesse de BMW 325i en dotation et un tiret cadratin.

> **Trou bouché le 8 août** : `node outil-dev/base.js` applique les mêmes règles au contenu de Supabase. Il ne réécrit aucun critère, il présente chaque ligne de la base comme une page et fait tourner les règles existantes dessus.

> Le live-editor sert la base **avant** le HTML. Corriger un fichier ne change rien pour un visiteur si un texte existe en base sous la même clé. **Toute correction de texte doit être suivie d'une vérification en base.**

**L'audit ne voit pas le rendu.** Il ne dira jamais qu'un filet est invisible sur fond sombre, qu'un bloc est sauté par le scroll snap, ou qu'un bouton tombe sous la ligne de flottaison.

**L'audit ne voit pas l'exécution.** C'est le rôle de `fumee.js`.

> **Trou partiellement bouché le 8 août** : `node outil-dev/parcours.js` clique. Accordéon de la FAQ, portes de l'Académie qui naviguent par `onclick` et non par un `<a>`, menu burger, tirage des vidéos, absence de vidéo sur téléphone, calendrier des Événements. Dix parcours.
>
> **Ce qui reste non testé** : inscription, connexion, sauvegarde d'un texte par JB. Ces parcours écrivent dans la base de production, et personne n'a demandé à y semer des données de test. Ils attendent un environnement séparé ou un compte d'essai.

**Un outil neuf peut regarder au mauvais endroit.** Le contrôle négatif dit si un outil voit ce qu'il regarde. Il ne dit pas s'il regarde partout. `base.js` a été écrit le 8 août pour couvrir la base, validé par témoin, et il ratait quand même les tirets cadratins de `events.type` parce qu'il ne lisait que `site_content`. Avant de déclarer un domaine couvert, énumérer les endroits où la chose peut se trouver.

**Sur cette machine, `cdn.jsdelivr.net` est bloqué**, donc `live-editor.js` ne se charge jamais et une page affiche toujours son HTML. Un rendu local ne prouve rien dès qu'un texte existe en base.

> **Le 8 août, `fyaybxamuabawerqzuud.supabase.co` l'a été aussi**, en cours de session. Ce n'est donc pas un acquis stable : le vérifier plutôt que le supposer, dans un sens comme dans l'autre. `curl --noproxy '*' -o /dev/null -w '%{http_code}' https://fyaybxamuabawerqzuud.supabase.co/rest/v1/` répond en une seconde. Quand la base est injoignable en HTTP, le serveur MCP Supabase, lui, continue de répondre : c'est la voie de repli pour lire ou corriger du contenu.

**L'audit ne voit pas le contrat entre la page et la base.** Le 8 août, la clé étrangère de `inscriptions.event_id` visait `track_days` alors que le site envoie un identifiant venu de `events`. Chaque inscription était refusée depuis toujours. Le code était correct, le schéma était cohérent, et c'est l'accord entre les deux qui ne l'était pas. Voir D-075.

> **La façon de tester ça sans rien écrire en production** : remplacer `fetch` le temps du clic, capturer la requête et simuler la réponse. C'est ce que font les deux parcours d'inscription. Ils sont jouables partout, y compris chez Yoan.

**L'audit ne voit pas les droits.** Aucun des quatre outils ne lit les policies de sécurité. Le 8 août, sept policies sur huit se sont révélées fausses en toutes circonstances, et rien ne l'avait jamais signalé : le code est correct, la base est correcte, c'est l'accord entre les deux qui ne l'est pas. Voir D-073.

> **La question à poser avant de conclure qu'un bouton d'administration marche** : est-ce que la policy qui l'autorise cherche le rôle dans `app_metadata`, par `est_admin()` ? Le claim `auth.jwt() ->> 'role'` vaut toujours `authenticated`, jamais le rôle applicatif. Une policy qui l'interroge est fausse par construction.
>
> **Et jamais dans `user_metadata`.** Cette règle disait le contraire jusqu'au 9 octobre 2026. `user_metadata` est écrit par l'utilisateur lui-même, à l'inscription comme après : n'importe qui pouvait se créer un compte, s'y déclarer `admin` et réécrire le site. Le rôle vit maintenant dans `app_metadata`, que seul le serveur écrit, et `handle_new_user()` donne `client` à toute inscription. Voir D-193.

**Le dashboard admin ne se teste pas ici.** Il exige une session authentifiée et importe Supabase depuis jsdelivr. Aucun des quatre outils ne l'atteint, et ce qui y est corrigé se vérifie par lecture, par banc d'essai isolé, ou chez Yoan. Le dire quand c'est le cas plutôt que laisser croire à une vérification.

---

## 5. Les décisions qui reviennent sans cesse

Rappel des pièges de contenu qui ont coûté du temps plusieurs fois.

- **Le Challenge JB EMERIC et la BMW 325i HTCC sont morts**, D-008. Ils ressortent régulièrement : dans des titres de vidéos, dans des classes CSS, dans la base. Régle `offres-mortes`.
- **Le contenu du live-editor n'est jamais jugé ni réécrit** comme s'il était de nous, sauf demande explicite de Yoan. `ctx.pages[].utile` l'a déjà retiré.
- **Les avis clients sont des citations réelles.** Ils restent mot pour mot, maladresses comprises.
- **Un emplacement que JB doit remplir garde sa balise `<img>`.** Le live-editor ne voit que les `img` et `video` déjà présents. Un cadre vide lui est inaccessible.
- **Les photos ont leurs droits acquis**, D-040. Question tranchée, ne pas la rouvrir.

---

## 6. Le ratio 95 % de correction, 5 % de visible

La partie que la documentation ne résout pas, et qui demande un changement de méthode.

### 6.1 D'où vient réellement le temps

**Une dette accumulée qui se paie une fois.** Le site n'avait jamais été vérifié. Le tableau de bord admin ne fonctionnait pas, le calendrier de `track.html` n'existait pas, le vote était une animation décorative. Ce sont de vraies pannes, et les trouver a de la valeur même si ça ne se voit pas.

**Mais deux causes sont de mon fait.**

**La dérive.** Yoan demande une chose, je trouve un défaut en route, je le corrige, j'en trouve un autre. À la fin la demande initiale est faite, plus cinq réparations qu'il n'a pas demandées. Certaines étaient importantes. Le problème est que ses priorités cessent de conduire le travail.

**Les instruments faux.** Section 2. Chaque piège a coûté un aller-retour complet, parfois deux.

### 6.2 Ce qui change

1. **Un défaut trouvé hors de la demande se note, il ne se corrige pas.** Sauf s'il casse la chose demandée, ou s'il est dangereux. Sinon il va dans `docs/05` et Yoan décide.
2. **Avant de commencer, dire ce que Yoan verra à l'écran quand ce sera fini.** Si la réponse est « rien », le dire tout de suite et lui laisser le choix de continuer.
3. **Contrôle négatif obligatoire** avant toute conclusion favorable. Section 2.1.
4. **Un piège d'instrument rencontré s'écrit ici, dans la minute.** C'est ce qui rend la prochaine session moins chère.
5. **Le cadrage avant la construction.** Le 7 août, Yoan a dû arrêter le travail pour parler de structure. La fiche `docs/chantiers/2026-08-07-page-evenements.md` en est sortie en une conversation. Elle aurait évité plusieurs jours de corrections sur une structure jamais validée.

### 6.3 L'outillage, et ce qu'il couvre

Quatre outils, tous dans `outil-dev/`, dossier forcé en 404 par `_redirects` avec `docs/` et `.claude/`. Aucun n'est servi au public.

| Outil | Répond à |
|---|---|
| `node outil-dev/audit/audit.js` | ce qui est écrit dans les fichiers est-il correct |
| `node outil-dev/base.js` | ce qui est enregistré dans Supabase est-il correct |
| `node outil-dev/fumee.js` | les pages tournent-elles sans erreur |
| `node outil-dev/parcours.js` | les boutons font-ils quelque chose |
| `node outil-dev/visiteur.js --base=<instantané>` | que voit le visiteur, textes de la base compris (section 2.17) |

Les trois derniers ont besoin du serveur local, `node outil-dev/dev-server.js`.

**Ce qui n'est toujours pas couvert** : le rendu visuel, qui demande un œil, et tout parcours qui écrit en base.

---

## 7. Comment se servir de ce fichier

**Au début d'une session** : lire les sections 3 et 4. Elles disent ce qui est acquis et ce qui ne l'est pas. Ne pas revérifier ce qui est en section 3.

**Avant de fabriquer un script de vérification** : lire la section 2. Le piège est probablement déjà décrit.

**Avant d'annoncer un résultat favorable** : contrôle négatif.

**En fin de session** : ajouter les pièges rencontrés en section 2, mettre à jour la section 3, et rien d'autre. Ce fichier doit rester court pour rester lu.

### Commentaires retirés à la construction (11 décembre 2026)

Les commentaires du dépôt ne sont plus servis : `outil-dev/publication-propre.js` les retire pendant la construction Netlify. Conséquence : « Afficher le code source » sur jbemeric.com ne montre plus de commentaire, et un écart entre le dépôt et le site en ligne sur ce point est normal. Pour vérifier le nettoyage : copier le dépôt, lancer le script sur la copie, servir la copie (`PORT=3100 node outil-dev/dev-server.js` depuis la copie) et passer `JBE_BASE=http://localhost:3100 node outil-dev/parcours.js`. Le texte visible (noms dans les avis, palmarès) n'est pas concerné.

### Tâches de JB : parler en numéro de liste, jamais en identifiant (12 décembre 2026)

Demande de Yoan : les tâches de JB se désignent par leur rang dans la liste de ce qui reste à faire, 1 à n dans l'ordre d'arrivée, et ce rang bouge quand JB en termine une. L'identifiant de la table `taches_jb` (14, 17…) reste interne : il sert aux appels (`POST /taches/{id}`), il ne s'écrit jamais à Yoan ni à JB. Le rang est calculé par `enAttente()` dans `netlify/functions/_taches.js` (champ `numero`, servi par `GET /taches` de l'assistant). Une tâche se crée sans mail à JB : elle part dans son mail du soir (D-255).

### Les consignes de l'assistant de JB sont dans la base, pas dans le code (12 décembre 2026)

Piège payé : `CONSIGNES_SECOURS` dans `netlify/functions/mcp.js` ne sert que si la base ne répond pas. Les consignes réellement envoyées à ChatGPT sont dans `reglages_assistant` (clé `consignes`), relues toutes les 60 secondes. Une consigne ajoutée seulement dans le code n'est jamais active. Toujours modifier les deux, puis vérifier en ligne : `initialize` sur l'adresse MCP renvoie le texte dans `instructions`.
