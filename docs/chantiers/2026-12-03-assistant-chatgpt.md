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
