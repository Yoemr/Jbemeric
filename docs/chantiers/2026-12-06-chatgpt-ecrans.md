# Le ChatGPT de JB devient un logiciel

6 décembre 2026. Demande de Yoan : « Est-ce qu'il est possible d'intégrer des genres de widgets directement à ChatGPT, reliés au site ? L'idée est de transformer l'interface de son GPT pour que ça ressemble presque à un logiciel. » Fiche et maquette demandées (« fais la fiche et la maquette »). Rien n'est construit sur le serveur avant validation.

## Le constat

JB parle à son assistant et reçoit du texte. Pour savoir qui vient samedi, il lit un paragraphe ; pour décaler un stage, il écrit une phrase et attend la question de confirmation. Le tableau de bord, lui, a des écrans à gros boutons, mais JB vit dans ChatGPT. Un écran existe déjà dans ChatGPT : la liste des tâches (`afficher_taches`, ressource `ui://widget/taches.html`, fiche 2026-12-04-taches-pour-jb).

## La proposition : les écrans du tableau de bord, dans la conversation

Quatre écrans, dans cet ordre :

1. **Accueil.** S'ouvre quand JB dit bonjour : messages sans réponse, réservations de la semaine, prochains stages avec leur remplissage, tâches de Yoan. Chaque ligne ouvre l'écran qui va avec.
2. **Agenda.** Le mois, les stages écrits dans leur case (« 4 enfants, Brignoles »). Toucher un stage l'ouvre ; toucher un jour libre propose les modèles.
3. **Un stage.** Le jour en toutes lettres, trois grands chiffres (enfants, prix, déjà payé), les enfants inscrits, et les gros boutons du Calendrier : « Le même, une semaine après », « Changer le prix », « Fermer les inscriptions », « Retirer du site », « Écrire aux familles ».
4. **Messages.** Les messages sans réponse ; « Répondre » demande à l'assistant un brouillon, que JB valide d'un clic.

Mêmes couleurs que le tableau de bord (menu bleu nuit, fond beige, cartes blanches, jaune pour les boutons), mêmes mots du métier, texte de 18 pixels au moins.

## Comment ça marche

- **Un seul écran-programme**, `ui://widget/jbemeric.html`, qui sait dessiner les quatre écrans. Un outil `ouvrir_ecran` (paramètre `ecran` : accueil, agenda, stage, messages ; et l'identifiant du stage ou le mois) le porte. Ajouter un cinquième écran plus tard se fait dans la ressource, sans toucher à la liste des outils : ChatGPT ne la relit presque jamais (acquis : il a fallu un « Actualiser » à la main pour les tâches). C'est la porte fixe (D-227), appliquée aux écrans.
- **Les boutons agissent.** L'écran appelle les outils du site lui-même (`window.openai.callTool`), sans passer par une phrase : un clic, le site change, l'écran se redessine avec un bandeau « Annuler » de six secondes, comme dans le Calendrier. Les outils concernés doivent être déclarés appelables depuis un écran.
- **L'argent et les mails** gardent la règle actuelle : le site renvoie l'aperçu et un code de confirmation, l'écran montre l'aperçu (le mail final, ou l'ancien et le nouveau prix), et le bouton « Envoyer » ou « Garder ce prix » est le oui de JB. Rien ne part sans ce clic.
- **Ce qui demande de la rédaction** (un brouillon de réponse, un mail aux familles) est rendu à l'assistant (`sendFollowUpMessage`) : il écrit, puis l'écran d'aperçu revient.
- **Plein écran.** Un bouton « Agrandir » passe l'écran en plein écran (`requestDisplayMode`) : ChatGPT disparaît presque, il reste le logiciel.
- **Sécurité inchangée.** L'écran ne reçoit que ce que l'outil lui donne, et chaque action repasse par le serveur MCP avec la connexion de JB. Rien de nouveau n'est ouvert sur le site.

Les noms exacts des fonctions de ChatGPT (`callTool`, `requestDisplayMode`, la déclaration des outils appelables) seront relus dans la documentation d'OpenAI au moment de construire : elle bouge vite.

## Les ponts entre le site et ChatGPT

Yoan : « Ce serait bien qu'il y ait des ponts. Le site peut ouvrir son GPT si nécessaire, et vice versa. » JB ne doit jamais se demander où faire une chose : chaque outil l'envoie à l'autre au bon endroit, d'un clic.

- **Du tableau de bord vers ChatGPT.** Là où il faut rédiger ou réfléchir, un bouton « Demander à mon assistant » ouvre ChatGPT sur une nouvelle conversation, la demande déjà écrite (adresse `chatgpt.com/?q=…`) : « Prépare un mail aux familles du stage du samedi 19 décembre (stage n° …) », « Aide-moi à répondre au message de Donna Rivera (message n° …) ». L'assistant ouvre alors l'écran qui va avec. Premiers endroits : Écrire aux familles, un message à répondre, une tâche de Yoan.
- **De ChatGPT vers le tableau de bord.** Chaque écran a un lien « Ouvrir dans le tableau de bord » qui mène à la même chose (le même stage, le même client), pour ce qui ne tient pas dans ChatGPT : photo, texte long d'un stage, réglages.
- **Il faut pour cela des adresses précises dans le tableau de bord.** Aujourd'hui, une adresse n'ouvre qu'un onglet (`#calendrier`). Il faudra `#calendrier/2026-12-19` (un stage), `#clients/<adresse>` (un client), `#messages/<id>` (un message). Cela sert aussi aux liens des mails envoyés à JB.
- **À vérifier sur l'ordinateur de JB** : il utilise l'application ChatGPT de bureau. Un lien `chatgpt.com/?q=` ouvre peut-être le navigateur au lieu de l'application ; on testera les deux et on gardera ce qui marche chez lui.

## Les limites

- ChatGPT reste autour : sa barre latérale et ses menus ne changent pas. L'écran apparaît quand l'assistant appelle l'outil (« bonjour », « mon agenda », « qui vient samedi ? »).
- Une seule actualisation de l'application jbemeric dans ChatGPT est nécessaire, sur l'ordinateur de JB, pour que l'outil `ouvrir_ecran` existe. C'est la même que celle déjà en attente pour les tâches : une seule fois pour les deux.
- Sur iPhone, l'écran est plus étroit : la mise en page téléphone du tableau de bord sert de modèle.

## Ce que Yoan verra

Avec la maquette : une fausse conversation ChatGPT. JB écrit « Bonjour », l'Accueil apparaît ; un clic sur un stage ouvre sa fiche ; « Changer le prix », « Écrire aux familles », « Annuler » se jouent pour de faux ; « Agrandir » montre le plein écran. Une fois construit : la même chose dans le vrai ChatGPT de JB, sur le site d'essai d'abord.

## Ordre proposé

1. La ressource et l'outil `ouvrir_ecran` avec l'Accueil seul, vérifiés sur le site d'essai. Les adresses précises du tableau de bord et les premiers boutons « Demander à mon assistant ».
2. Agenda et Un stage, avec les boutons et l'annulation.
3. Messages.
4. L'actualisation dans le ChatGPT de JB, le jour où Yoan a accès à son ordinateur.

## Décision de Yoan

« Tout seul, c'est validé, construis » (6 décembre) : l'Accueil s'ouvre au premier message de chaque conversation.

## Construit le 6 décembre 2026 (site d'essai)

- **L'écran** : `netlify/functions/_ecran-html.js`, servi par `mcp.js` sous `ui://widget/jbemeric.html`. Il dessine accueil, agenda (création d'un stage depuis un modèle sur un jour libre), stage (les cinq gros boutons, le prix au pas de 5 €), messages, et l'aperçu d'un mail. Boutons « Agrandir » (plein écran) et « Tableau de bord ↗ ». Il lit `window.openai` à chaque fois (il peut arriver après le script).
- **Les outils** : `ouvrir_ecran` (écran, mois, stage) ; `repondre_message` et `ecrire_aux_familles` affichent leur aperçu dans l'écran, et le bouton Envoyer refait l'appel avec le code de confirmation ; `geste_ecran` (dupliquer, prix, complet, site, créer, annuler) est réservé à l'écran : invisible du modèle (`_meta.ui.visibility: ["app"]`), absent de `actions_disponibles` et de `faire_action`, et il exige le jeton d'écran (12 heures) que `mcp.js` met dans le `_meta` du résultat, que seul l'écran lit.
- **Le serveur** (`assistant.js`) : `GET ecran/{accueil|agenda|stage|messages}`, `POST ecran/geste`. Un geste passe par `creer` et `modifier`, avec l'argument `interne` (le clic de JB vaut confirmation) : il est inscrit au journal et s'annule. Annuler un stage créé l'efface s'il n'a aucun inscrit, comme dans le tableau de bord.
- **Les consignes** : `ouvrir_ecran` (accueil) au premier message, ne pas recopier l'écran ; les demandes envoyées par l'écran (répondre, écrire aux familles) mènent à l'aperçu dans l'écran.
- **Les ponts** : adresses précises dans le tableau de bord (`#calendrier/AAAA-MM-JJ`, `#messages/<id>` ; `JBE.ouvrir(cle, detail)`, `rendre(zone, detail)`, `cible(def, detail)`) ; boutons « Le faire écrire par mon assistant ↗ » (Écrire aux familles) et « Préparer la réponse avec mon assistant ↗ » (un message), qui ouvrent `chatgpt.com/?q=` avec la demande (`JBE.assistant`).
- **Vérifié** : la chaîne MCP jouée sur une fausse base (liste des outils, ressources, les quatre écrans, aperçu d'un mail) ; contrôles négatifs : un geste sans jeton est refusé sans rien écrire, et `faire_action` ne connaît pas `geste_ecran` ; l'écran joué dans Chromium avec un faux ChatGPT branché sur ce serveur (accueil, stage, « Le même, une semaine après », Annuler, agenda, demande à l'assistant), ordinateur et téléphone sans débordement ; parcours « ponts » (contrôle négatif fait : une adresse précise ignorée est vue) ; tous les parcours du tableau de bord passent.
- **Reste** : l'actualisation de l'application jbemeric dans le ChatGPT de JB, sur son ordinateur (la même que pour les tâches) ; vérifier chez lui qu'un lien `chatgpt.com/?q=` ouvre bien son application ChatGPT.

## En service chez JB, 6 décembre 2026

Après la présentation à ChatGPT (`_pont-ecran.js`, acquis 2.37), une nouvelle actualisation des outils et une nouvelle conversation, l'écran s'affiche dans le ChatGPT de bureau de JB (Yoan : « ça fonctionne, un peu lent »). Yoan a désormais un accès permanent à l'ordinateur de JB (Bureau à distance Chrome, avec son propre compte Google).

Tâches de JB mises à jour le 7 décembre : PayPal (n° 2) repart avec le compte Promotion Sport Auto (le premier essai s'était fait sur le compte personnel de JB) ; la tâche des coûts (n° 5) perd sa partie de diagnostic, devenue inutile.
