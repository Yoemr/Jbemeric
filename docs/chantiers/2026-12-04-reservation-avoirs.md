# Réservation karting enfant avec tarif dégressif et avoirs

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

## Avis critique

Le mécanisme d'avoir sert à une seule chose : faire payer à chaque famille le tarif de groupe que personne ne connaît au moment de réserver. Il a un prix : un registre d'avoirs à tenir des mois, une dette envers les familles, un décalage (on paie toujours le tarif du stage précédent), et le risque même que JB veut supprimer (avoir utilisé deux fois).

**Alternative plus simple, sans avoir** : le parent paie 290 € en réservant ; après le stage, quand JB valide la journée, le site rembourse automatiquement l'écart par PayPal (remboursement partiel). Chaque famille paie le vrai tarif de son stage, tout de suite, sans registre ni expiration. Coût : PayPal ne rend pas sa commission sur la partie remboursée.

**Ce que l'avoir apporte en plus** : il retient la famille (l'argent reste chez JB pour le prochain stage). Si c'est le but, c'est un choix commercial, et il se défend.

## Questions pour JB (et Yoan)

1. Avoir ou remboursement de l'écart ? Si avoir : pourquoi (fidéliser, trésorerie, habitude) ?
2. Le tarif final se fige quand : la veille, le matin du stage, ou à la validation après le stage ? Un enfant absent compte-t-il dans le groupe ?
3. Annulation par le parent : jusqu'à quand, et remboursement ou avoir ?
4. Un avoir peut-il servir pour un frère ou une sœur, ou seulement pour l'enfant qui l'a gagné ?
5. Comptes parents : faut-il vraiment un mot de passe ? Un lien envoyé par mail (sans mot de passe) est plus simple pour des parents qui réservent deux fois par an.
6. Les fichiers V4 et V7 : il faut les voir pour reprendre les avoirs en cours.

## Découpage proposé (après réponses)

1. Le barème et le tarif final, dans le tableau de bord (JB valide une journée, le site calcule).
2. Remboursement de l'écart **ou** registre d'avoirs, selon la réponse 1.
3. L'accès parent et ses enfants.
4. Exports, liste d'attente, multi-moniteur.

## Ce que Yoan verra à la fin

Sur le site : la réservation enfant affiche le prix et, selon le choix, l'avoir déduit. Dans le tableau de bord : un tableau par journée, un bouton « Valider la journée », les remboursements ou avoirs calculés seuls, les exports Excel.
