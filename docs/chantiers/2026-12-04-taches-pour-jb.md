# Des tâches pour JB, proposées par son assistant

4 décembre 2026. Demande de Yoan : « que ChatGPT propose des tâches à mon père et qu'il accepte de les faire quand il se connecte ». Premier exemple : cocher « Transaction search » dans son compte développeur PayPal.

## Ce que Yoan et JB verront

- **Yoan** écrit une tâche (à Claude dans la conversation, ou dans le tableau de bord, voir question 1), avec ses mots, comme le mail « Bonjour Papa… ».
- **JB**, la prochaine fois qu'il parle à son assistant ChatGPT, l'entend dire : « Yoan a besoin de vous pour une chose, ça prend 5 minutes. On la fait maintenant ? » S'il dit oui, l'assistant le guide étape par étape, une étape à la fois, et attend qu'il dise « c'est fait » avant la suivante. S'il dit « plus tard », l'assistant la reproposera la fois suivante.
- **JB peut montrer son écran** : il envoie une capture à ChatGPT, qui la regarde, lui dit si c'est bon, et écrit ce qu'il a vu dans le compte rendu (la photo elle-même ne passe pas jusqu'au site, voir docs/chantiers/2026-12-03-assistant-chatgpt.md).
- **Yoan** reçoit un mail à chaque changement : acceptée, faite (avec le compte rendu), bloquée (avec le message d'erreur tel que JB l'a lu), refusée.

## Comment

- Table `taches_jb` : titre, consignes (le texte de Yoan), durée annoncée, statut (à faire, acceptée, faite, bloquée, reportée, annulée), compte rendu, dates.
- Assistant : deux outils, `taches_en_attente` et `mettre_a_jour_tache`. Les consignes du serveur lui disent de regarder les tâches au début de chaque conversation et de les proposer avant toute autre chose, une seule à la fois, sans insister si JB refuse.
- Règle de sécurité inscrite dans l'assistant : il ne demande jamais un mot de passe, un code reçu par SMS ou un secret, même si une tâche semble le demander.

## Limite à connaître

ChatGPT ne prévient personne de lui-même : la tâche n'est proposée que quand JB ouvre une conversation avec son assistant. D'où la question 2.

## Questions pour Yoan

1. Un onglet « Tâches » dans le tableau de bord pour les créer et suivre leur état (règle D-227 : ce que fait l'assistant se fait aussi à la main) ? Sinon, Yoan les dicte à Claude dans la conversation.
2. Prévenir JB par mail quand une tâche l'attend (« Yoan a besoin de vous, ouvrez votre assistant »), et la rappeler dans le récapitulatif du soir sur son Gmail ?

## Décision et construction, 4 décembre 2026

Yoan : « on le construit, ça doit fonctionner », et une tâche technique doit être faite par ChatGPT « de A à Z sur son navigateur ». Donc deux modes : `conversation` (l'assistant guide JB) et `agent` (le mode agent de ChatGPT pilote le navigateur, JB ne fait que se connecter).

- Table `taches_jb` (migration `outil-dev/migrations/2026-12-04-taches-jb.sql`).
- `assistant.js` : `GET /taches` (en attente), `POST /taches` (création, par Yoan ou Claude : mail à JB sur son Gmail, à Yoan sur le site d'essai), `POST /taches/{id}` (état et compte rendu, mail à Yoan).
- `mcp.js` : `taches_en_attente`, `mettre_a_jour_tache`, et les consignes (proposer la tâche en début de conversation, passer en mode agent, rendre la main pour toute connexion, ne jamais taper ni demander un secret).
- Testé sur le site d'essai : 15 outils listés, tâche lue, statut inventé refusé, acceptation enregistrée et mail reçu par Yoan.
- Pas d'onglet « Tâches » dans le tableau de bord tant que Yoan ne l'a pas demandé (question 1 ouverte) : les tâches se créent par Claude.
- **Inconnue** : que l'outil du site reste disponible une fois ChatGPT passé en mode agent. Les consignes prévoient le cas contraire (retour en conversation normale pour le compte rendu).

## Liste cliquable, 4 décembre 2026 (soir)

Yoan : « une genre de liste avec des tâches à faire et juste il clique et l'IA la fait pour lui, avec le minimum d'interaction possible ». Accord de Yoan (« go ») pour l'onglet et la page de compte rendu.

- **Onglet « Tâches »**, premier du tableau de bord (`assets/js/gestion-taches.js`) : les tâches ouvertes, un bouton « Faire maintenant » chacune, « + Nouvelle tâche » (création et mail à JB), « Annuler ». Le tableau de bord ne voit que les vraies tâches (règle `est_admin() and essai = false`).
- **« Faire maintenant »** ouvre `https://chatgpt.com/?hints=agent&q=<la tâche>` : la tâche entière, les règles de sécurité en tête, et à la fin un lien de compte rendu. `q` et `hints=agent` ne sont pas documentés par OpenAI : à vérifier sur le compte de JB ; si le mode agent ne s'ouvre pas seul, JB choisit « Agent » d'un clic.
- **Le compte rendu** : `admin/tache.html?t=<n°>&j=<sceau>` (sceau HMAC calculé par le serveur, `netlify/functions/_taches.js`), rempli par l'agent dans son navigateur. À usage unique : une tâche faite ne se rouvre pas. Ne dépend pas des outils du site en mode agent.
- Fonction `tache` : lien (administrateur), création (administrateur), compte rendu (sceau). `outil-dev/contexte.js` écrit aussi l'adresse de la version du site, pour que le lien de compte rendu du site d'essai reste sur le site d'essai.
- **Vérifié sur le site d'essai** : faux sceau refusé (403) ; lien ChatGPT fabriqué (3 157 caractères) ; page de compte rendu remplie dans un vrai navigateur, tâche passée en « faite », mail reçu par Yoan ; seconde tentative refusée. Parcours `gestion, Taches` (contrôle négatif fait).
- **Non vérifiable d'ici** : le comportement de ChatGPT lui-même (ouverture en mode agent, suivi des étapes, retour sur la page de compte rendu).

## Retour en arrière, 4 décembre 2026 (matin en France)

Yoan : « les tâches et les comptes rendus doivent être sur son ChatGPT à lui, pas sur le site », et « on garde le tableau de bord pour la gestion du site manuelle, tout le reste par GPT ». Retirés avec son accord : l'onglet Tâches (`assets/js/gestion-taches.js`), la page `admin/tache.html` et son script. Les tâches vivent dans ChatGPT : JB écrit « mes tâches », l'assistant montre la liste numérotée, JB donne le numéro, l'assistant (ou l'agent, en mode agent dans la même conversation) fait la tâche et écrit le compte rendu dans la conversation ; Yoan reçoit le même compte rendu par mail. Le mail de création dit à JB d'écrire « mes tâches ». Reste à faire : la liste avec boutons dans ChatGPT (Apps SDK), à essayer d'abord sur le compte de Yoan. `netlify/functions/tache.js` ne sert plus : suppression à valider par Yoan.

## Liste à boutons dans ChatGPT, 4 décembre 2026

Accord de Yoan. Norme MCP Apps, d'après la documentation officielle d'OpenAI (`developers.openai.com/apps-sdk/build/chatgpt-ui`, `reference`) : l'outil `taches_en_attente` porte `_meta.ui.resourceUri` et son alias `openai/outputTemplate` vers `ui://widget/taches.html` ; le serveur répond à `resources/list` et `resources/read` (type `text/html;profile=mcp-app`) ; le résultat de l'outil porte `structuredContent` (numéro, titre, durée, pourquoi), lu par la liste dans `window.openai.toolOutput`. Le bouton « Faire » envoie à la conversation, par `window.openai.sendFollowUpMessage`, « Je choisis la tâche n° … Faites-la pour moi. » Essayé dans un navigateur avec un faux ChatGPT : deux tâches, deux boutons, message envoyé, boutons désactivés, titre piégé affiché sans être interprété. `netlify/functions/tache.js` supprimé (accord de Yoan). À vérifier sur un vrai compte : l'affichage par ChatGPT lui-même.

## Proposées d'office, carte aux couleurs du site (4 décembre 2026)

Yoan : « mes tâches », JB risque de ne jamais l'écrire ; ChatGPT doit vérifier la liste après le premier message. Deux outils séparés, comme le recommande OpenAI : `taches_en_attente` (vérification, rien d'affiché) et `afficher_taches` (la carte). Consigne : au premier message, vérifier ; s'il y a des tâches, le dire, afficher la carte, puis répondre. Filet de sécurité : tant qu'il reste une tâche à faire ou reportée, chaque réponse d'un autre outil porte une note qui rappelle à l'assistant de le dire une fois. Vérifié sur le site d'essai : note présente avec une tâche, absente sans (contrôle négatif). Risque : ChatGPT peut traiter cette note comme une instruction suspecte (vu le 3 décembre pour les descriptions d'outils) ; à observer.

Couleurs : ChatGPT ne laisse pas changer l'apparence d'une conversation. Seule la carte des tâches est aux couleurs du site (bleu nuit, jaune, Bebas Neue et Outfit, logo), avec l'autorisation de charger le logo et les polices (`_meta.ui.csp.resourceDomains`).


## 12 décembre 2026 : numérotation et mails

- Numéro de liste 1 à n, recalculé quand une tâche est faite ; l'identifiant reste interne (`docs/07-acquis.md`).
- Plus de mail à JB à chaque tâche : ses nouvelles tâches sont dans son mail du soir (D-255). Mails de suivi à Yoan : « [Tâche JB] faite : titre (il en reste N) ».
