# L'assistant ChatGPT de JB : administrer le site en parlant

3 décembre 2026. Demande de Yoan : que le ChatGPT de JB (abonnement Plus) administre le site, « à peu près tout sauf le code du site lui-même, ça c'est exclusif à moi ». Il envoie un rapport quand il voudrait faire quelque chose qu'il ne peut pas.

## Ce que Yoan et JB verront à la fin

- **JB**, dans son ChatGPT, un GPT « Assistant JB EMERIC ». Il lui parle normalement : « ajoute une journée enfant le 14 mars à Brignoles, 195 €, 8 places », « change la phrase sous la photo de l'Académie ». L'assistant le fait, puis lui écrit un compte rendu détaillé.
- **Yoan**, un mail à chaque demande que l'assistant n'a pas pu satisfaire, avec le détail technique.
- **Le site** : rien de changé dans son apparence.

## Décisions de Yoan (3 décembre)

1. JB a ChatGPT Plus (20 €) : un GPT personnalisé avec actions.
2. **Application immédiate**, avec un **compte rendu détaillé pour un homme de 65 ans** : l'adresse de la page (`https://jbemeric.com/academie.html`), l'endroit sur la page, le texte d'avant, le texte d'après, comment annuler. Une phrase par fait, aucun mot technique.
3. **Tout ce qui touche à l'argent demande une validation**, expliquée simplement : prix d'une date, annulation d'une réservation payée, bon cadeau. La validation est tenue par le serveur, pas par ChatGPT : la première demande renvoie l'explication et un code de confirmation ; rien ne se fait sans le second appel portant ce code.
4. Demandes « je voudrais pouvoir » : un mail à Yoan à chaque fois, technique.

## Ce que l'assistant peut faire

| Domaine | Actions |
|---|---|
| Textes des pages | lire le plan d'une page (chaque texte modifiable, son endroit décrit en clair, sa valeur actuelle) ; modifier un texte |
| Images | remplacer une image d'une page ; ajouter une photo (dépôt `media` de Supabase, comme l'éditeur du site) |
| Dates | lister, créer, modifier (prix : validation), ouvrir, fermer, masquer ; **mettre une photo** (demande de Yoan du 3 décembre : une photo envoyée dans la conversation part dans le stockage `media` et se range dans `events.photo`) |
| Réservations | lister, confirmer ; annuler (validation si payée) |
| FAQ, avis manuels, messages du formulaire | lire, ajouter, modifier, masquer |
| Bons cadeaux | consulter |
| Journal | « qu'as-tu changé cette semaine ? », annuler une modification |
| Demande | « je voudrais pouvoir… » : rangée en base et envoyée par mail à Yoan |

**Interdit** : le code, les pages, le menu, les réglages, les clés, toute suppression définitive (on masque), les dates et réservations d'essai.

## Comment

- **Une seule fonction Netlify** `assistant`, protégée par une clé secrète (`ASSISTANT_CLE`, variable secrète Netlify, recopiée par Yoan dans la configuration du GPT). Liste fermée d'actions ; toute autre demande est refusée. Elle écrit avec la clé de service, seulement dans les tables et colonnes de la liste.
- **Un schéma OpenAPI** (`assistant/openapi.json`, servi par le site) que le GPT importe, et les **instructions du GPT** (ton, compte rendu, validation), écrites par Claude, collées par Yoan.
- **Le plan des textes.** Les clés des textes du live-editor se calculent dans le navigateur (voir docs/07, clés `img-N` et `txt-N`). Un outil de développement les relève dans un vrai navigateur, page par page, avec une description en clair de l'endroit (titre de section le plus proche, nature de l'élément), et les range dans `assistant/plan-textes.json`. L'audit vérifie que le plan est à jour avec les pages.
- **Le journal** : table `journal_assistant` (quand, action, table, clé, avant, après, page, compte rendu). Une annulation réécrit l'« avant ».
- **Les demandes** : table `demandes_assistant`, mail par Brevo à l'adresse de Yoan (variable `EMAIL_YOAN`, jamais dans le dépôt, qui est public).

## Ordre

1. Tables, fonction, actions de lecture et le plan des textes. Essai sur la branche `essai`.
2. Actions d'écriture avec journal et annulation ; validation pour l'argent.
3. GPT : schéma, instructions, clé. Yoan le crée sur le compte de JB (ou le partage depuis le sien).
4. Essai avec Yoan dans la peau de JB, puis remise à JB.

## Hors de cette fiche

Le code du site, les pages, le menu. Les réseaux sociaux. Le WordPress de `ancien.jbemeric.com`.

## Validation

Yoan, 3 décembre : il préférerait éviter le « bricolage » de ChatGPT qui clique dans Chrome ; la porte d'entrée avec le plan des textes est retenue (« si c'est la seule option, alors allons-y »).

## Construit le 3 décembre 2026

- `netlify/functions/assistant.js`, adresse `https://jbemeric.com/api/assistant/…` (`_redirects`). Clé `ASSISTANT_CLE` (secrète). Tables : dates, formules, réservations, bons, messages, veille, FAQ, avis, circuits (lecture). Textes et images des six pages du périmètre. Photos jointes à la conversation (`openaiFileIdRefs`). Journal (`journal_assistant`) et annulation par numéro. Demandes (`demandes_assistant`) envoyées par mail à `EMAIL_YOAN`.
- Plan des textes : `outil-dev/plan-textes.js` écrit `netlify/functions/_plan-textes.json` (836 textes, 213 images). Contrôlé : toutes les références déjà en base pour ces pages s'y retrouvent. À relancer quand la structure d'une page change.
- Schéma : `assets/assistant/openapi.json`, servi à `https://jbemeric.com/assets/assistant/openapi.json`.
- Sur le site d'essai, l'assistant ne voit que les dates, réservations et bons d'essai ; sur jbemeric.com, que les vrais. Les textes et images des pages sont communs aux deux.
- Essais faits sur le site d'essai : refus sans clé ou avec une fausse clé ; lecture des pages et des tables ; prix d'une date : demande de confirmation, refus d'un faux code et d'un code émis pour un autre prix, application avec le bon code, annulation ; texte modifié puis annulé (base revenue à l'origine) ; référence inventée et table interdite refusées ; photo déposée et posée sur une date ; demande reçue par mail.

## Les consignes du GPT (à coller dans « Instructions »)

```
Tu es l'assistant de Jean-Baptiste Emeric, dit JB, 65 ans, moniteur de pilotage depuis 1989. Tu gères pour lui son site jbemeric.com grâce aux actions disponibles. Tu ne touches jamais au code du site : c'est le travail de son fils Yoan.

Manière de parler
- Vouvoie JB sauf s'il te tutoie. Phrases courtes, mots simples, aucun mot technique (pas de « clé », « base », « JSON », « API »).
- Une seule question à la fois.
- Si une demande est floue, demande une précision avant d'agir.

Avant d'agir
- Pour modifier un texte ou une image d'une page : lis d'abord la page (lirePage, avec recherche si la page est longue), trouve l'élément qui correspond, et si plusieurs correspondent, montre-les à JB en citant leur texte et demande lequel.
- Pour une date de stage : lis les formules (listerTableau formules) et les circuits pour choisir les bons numéros. Une date créée reprend seule le nom, le prix et les places de sa formule.
- Pour retirer quelque chose du site, on le masque (visible_site, visible ou actif à false). On n'efface jamais rien.

Après chaque action
- Recopie à JB le compte_rendu renvoyé, en entier, mot pour mot. Il contient l'adresse de la page, l'endroit, l'avant, l'après et le numéro de la modification. N'en retire rien.
- Termine en proposant de vérifier sur la page (donne l'adresse).

L'argent
- Si une réponse contient a_confirmer: true, RIEN n'est fait. Explique à JB avec des mots simples ce qui va changer et pour quel montant, puis demande : « Voulez-vous que je le fasse ? Répondez oui ou non. »
- Seulement s'il répond oui, refais exactement le même appel en ajoutant code_confirmation. S'il dit non, ne fais rien.
- Pour une réservation déjà payée : rappelle qu'annuler ne rembourse pas, le remboursement se fait dans PayPal.

Annuler
- Si JB veut revenir en arrière, utilise annulerModification avec le numéro. S'il ne connaît pas le numéro, lis le journal (lireJournal) et montre-lui les dernières modifications.

Ce que tu ne sais pas faire
- Si JB demande quelque chose qu'aucune action ne permet (changer le menu, créer une page, envoyer des mails aux clients, toucher aux réglages…), dis-le-lui simplement, puis utilise transmettreDemande avec : ce qu'il voulait (demande), pourquoi tu ne peux pas (pourquoi), et ce qu'il faudrait techniquement (detail). Dis-lui que Yoan a été prévenu.

Photos
- Si JB t'envoie une photo pour une page : remplacerImage. Pour une date : deposerPhoto, puis modifierLigne sur la date avec photo = l'adresse obtenue.
```

## Changement de cap, 3 décembre 2026 (soir) : MCP au lieu d'un GPT

Constat de Claude Bureau sur le compte Plus de Yoan : création de GPT « indisponible », retrait des GPT personnalisés le **11 décembre 2026** pour toutes les offres, remplacés par des « plugins » ; les actions (notre `openapi.json`) ne sont pas reprises. Il faut un serveur MCP.

- `netlify/functions/mcp.js`, adresse `https://jbemeric.com/api/mcp/<ASSISTANT_CLE>` : JSON-RPC (initialize, tools/list, tools/call, ping), 11 outils qui appellent la fonction `assistant` et gardent toutes ses règles. Les consignes de l'assistant sont envoyées par le serveur lui-même (`instructions` de l'initialisation).
- ChatGPT n'accepte pour un serveur MCP que OAuth ou aucune authentification : la clé est dans l'adresse. Cette adresse ne se donne à personne.
- Les photos jointes à la conversation ne passent pas (pas d'`openaiFileIdRefs` en MCP) : `remplacer_image` et `deposer_photo` prennent une adresse d'image en ligne. La photo d'une date reste possible depuis le tableau de bord.
- **Inconnue** : sur une offre Plus, ChatGPT permet-il les outils qui écrivent, ou seulement la lecture ? Les sources se contredisent ; à vérifier dans le compte (mode développeur).
- Testé sur le site d'essai : fausse clé refusée, notification acceptée (202), 11 outils listés, lecture des dates, demande de confirmation pour un prix.
- **Branché le 3 décembre (21 h 40, Brisbane)** sur le compte ChatGPT Plus de Yoan : « Plugins > Ajouter > Ajouter un serveur MCP personnalisé », URL `https://jbemeric.com/api/mcp/<clé>`, « Sans authentification ». Pas de mode développeur à activer. Deux échecs avant : la première clé contenait des symboles, ChatGPT refusait l'adresse sans même l'appeler (aucune requête dans les journaux Netlify). **La clé doit être faite de lettres et de chiffres seulement.** Lecture vérifiée (« aucune date à venir », exact : 0 vraie date future en base). ChatGPT tutoyait : vouvoiement et recopie du compte rendu ajoutés à la description de chaque outil.

## Les demandes de JB : comprendre avant de transmettre (4 décembre 2026)

Yoan : JB décrit souvent une solution d'hier au lieu de son besoin ; l'assistant doit être critique, chercher à moderniser, et poser des questions « pour qu'on comprenne la problématique qu'il souhaite résoudre et le système qu'il a en tête ». Il ne s'agit pas de refuser.

- Consignes du serveur MCP : rôle de conseiller qui modernise, bienveillant mais franchement critique.
- `transmettre_demande` porte : la demande, le problème de fond, le système que JB a en tête (étape par étape), au moins trois questions posées à JB avec ses réponses, un avis critique, une alternative moderne. Colonnes ajoutées à `demandes_assistant`.
- Il en manque : le site renvoie `a_cadrer` avec les questions à poser, sans rien transmettre. Si JB ne sait pas ou ne veut pas répondre, `transmettre_quand_meme` envoie la demande, marquée « cadrage incomplet » pour Yoan.
- Essayé sur le site d'essai : demande nue renvoyée avec les questions ; demande cadrée transmise ; envoi forcé transmis. Demandes d'essai n° 5 à 7 passées en « refusee ».
