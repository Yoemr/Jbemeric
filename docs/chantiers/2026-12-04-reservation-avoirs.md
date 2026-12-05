# Réservation karting enfant avec tarif dégressif et avoirs

**En pause depuis le 5 décembre 2026, en attente de la réflexion de JB.** Voir la dernière section.

4 décembre 2026. Demande n° 8 de JB, transmise par son assistant ChatGPT. Yoan : « on fait les deux » (la porte fixe de l'assistant, et ce chantier). À valider avant tout code.

## Ce que JB demande

**Le problème** : le suivi des stages enfants se fait à la main sur des fichiers Excel liés (références « V4 » et « V7 »), avec des erreurs, des doubles saisies et des avoirs utilisés deux fois.

**Le système qu'il a en tête**
- Un parent connecté choisit son enfant et une date. Prix affiché : 290 €.
- Un avoir validé est déduit automatiquement ; le parent paie le reste par PayPal ; l'inscription n'existe qu'une fois le paiement confirmé par le serveur.
- JB et le client sont prévenus, avec la date et l'origine de l'avoir.
- Après le stage, JB valide la journée ; le tarif final dépend du nombre d'enfants présents, et l'écart devient un nouvel avoir.
- Barème par enfant selon le nombre de pilotes : 1 = 290 €, 2 = 240 €, 3 = 224 €, 4 = 204 €, 5 = 186 €, 6 = 179 €. Au-delà de 6 : pas de tarif sans accord de JB.
- Nouvel avoir = 290 € moins le tarif final du stage, quel que soit l'avoir consommé. Exemple de JB : stage à 3 pilotes, avoir de 66 € chacun, prochain paiement 224 € ; second stage à 4, nouvel avoir de 86 €, prochain paiement 204 €.
- Avoirs gardés plusieurs mois, expiration non décidée.
- Six enfants au plus aujourd'hui ; plus tard 7 à 12 avec un second moniteur. Capacité réglable, plusieurs circuits, plusieurs moniteurs, liste d'attente sans paiement.
- Un tableau privé JB et Yoan par journée (inscriptions payées seulement), un registre global des avoirs, exports Excel.
- À essayer : jumeaux, 1 à 6 enfants, avoirs successifs, paiement échoué, doublon, dernière place, annulations. **Rien en ligne avant validation de JB.**

**Ce que son assistant a déjà répondu** : paiement direct oui (JB contrôle en parallèle) ; factures PayPal suffisantes, facture interne plus tard.

## Ce qui existe déjà sur le site

Réservation et paiement PayPal par date (`netlify/functions/paiement-*`, table `inscriptions`), essai et réel séparés, mails de confirmation, onglet Réservations. Pas de compte parent, pas d'enfant enregistré, pas d'avoir, pas de tarif qui dépend du nombre d'inscrits.

## Ce que Yoan a précisé (appel avec JB, 4 décembre)

Les deux mécanismes existent : un tarif dégressif pour qui réserve plusieurs places, et un avoir quand la journée se remplit. Yoan : un barème fixe ne couvre pas tous les cas ; il faut un calcul que JB règle lui-même, une proposition automatique qu'il valide, et connaître ses frais et sa marge.

## Le calcul proposé

prix par enfant = frais fixes de la journée ÷ nombre d'enfants + frais par enfant + marge

- À la réservation : prix calculé pour le nombre de places que la famille réserve.
- Après la journée : prix recalculé pour le nombre final d'enfants ; l'écart avec ce que la famille a payé par enfant devient un avoir, déduit de sa réservation suivante.
- Le barème actuel de JB suit déjà à peu près cette forme : environ 127 € de frais fixes partagés et 168 € par enfant, à 11 € près (moindres carrés sur ses six prix).
- JB règle trois nombres (frais fixes, frais par enfant, marge) et un plafond pour un enfant seul ; le site propose le barème, JB le valide avant qu'il serve.

## En attente

Tâche n° 5 de l'assistant de JB (« Vos coûts pour une journée de karting enfant ») : circuit, kart, autres frais, second moniteur, gain minimum, plafond. Avec ces chiffres, Claude montre à Yoan le barème calculé à côté de celui de JB, avant tout code. Les fichiers Excel V4 et V7 restent à demander pour reprendre les avoirs en cours.

## Découpage proposé (après les chiffres)

1. Le calcul et sa proposition, réglables dans le tableau de bord et par l'assistant.
2. La validation d'une journée et le calcul des avoirs.
3. La réservation qui déduit l'avoir.
4. Exports, liste d'attente, second moniteur.

## Ce que Yoan verra à la fin

Sur le site : la réservation enfant affiche le prix et, selon le choix, l'avoir déduit. Dans le tableau de bord : un tableau par journée, un bouton « Valider la journée », les remboursements ou avoirs calculés seuls, les exports Excel.

## Recadrage de Yoan, 5 décembre 2026 : en pause

- « Le client devrait systématiquement payer le même prix et voir le même prix. Seul l'avoir change. Sinon les clients vont attendre que d'autres réservent pour payer moins cher. » Donc : un prix unique affiché et payé ; la seule variable est l'avoir, après la journée, quand elle est remplie.
- La réservation de plusieurs enfants à prix dégressif, l'avoir rattaché au parent, la validation de la journée : jugés « usine à gaz pour pas grand chose », et peu clairs pour le client. À repenser avec JB.
- Le barème de la demande n° 8 (290 € à 179 €) a été lu à tort comme des prix ; le prix affiché de la journée est 195 €. Ce que représentent ces chiffres, et le prix maximum, sont à confirmer par JB.
- **Aucun prix de date n'est touché** : la date du 22 décembre reste à 195 € (vérifié le 5 décembre, journal de l'assistant : seules les deux opérations d'essai sur `tarifs_formules`, annulées).
- Ce qui existe déjà et reste en place sans effet sur le site : `tarifs_formules`, `assets/js/tarifs-calcul.js`, l'onglet Tarifs, la table `tarifs` de l'assistant. Le barème validé n'est lu par rien.
- Prochaine étape : la tâche n° 5 de l'assistant de JB (ses coûts), puis une discussion Yoan et JB sur la règle de l'avoir, avant tout code.
