# Bons et avoirs : un seul code en euros

9 décembre 2026. Fiche de construction, à valider par Yoan. Suite de `2026-12-04-reservation-avoirs.md` (section « Reprise, 8 décembre » : les trois règles expliquées à JB).

**Statut** : construit le 9 décembre 2026 (feu vert de Yoan), en attente de mise en ligne. Avoir valable un an (JB). D-240.

## Les deux tableaux de JB (mail du 9 décembre, « Tableau avoir »)

`Trets_V4_registre_avoirs.xlsx` et `Trets_V7_corrige.xlsx`, pour le coaching karting de Trets. Ce qu'ils apprennent :

- **Le barème est connu** : 290 € pour 1 enfant, 240 pour 2, 224 pour 3, 204 pour 4, 186 pour 5, 179 pour 6. Avoir par enfant : 0, 50, 66, 86, 104, 111 €. Au-delà de 6 : « à vérifier ». Le calcul des avoirs n'attend donc plus la tâche n° 5 (ses coûts).
- **Tout le monde paie 290 €**, et l'avoir est toujours 290 € moins le prix du barème, même si la famille a payé une partie avec un ancien avoir (« le nouvel avoir est calculé sur 290 € »). Conforme aux règles 1 et 2 : un avoir employé compte comme payé.
- **JB clôture le stage lui-même** : « Oui uniquement après stage terminé et règlement complet ; clôturer ensemble les participants ». Avant la clôture, l'avoir est une prévision, inutilisable. Cela répond à la question 1 : JB confirme d'un geste.
- **Seuls les inscrits confirmés comptent** dans le nombre d'enfants.
- **L'avoir appartient au participant** (nom, prénom, téléphone dans le tableau ; JB note que le site devra avoir « un compte parent vérifié, un identifiant stable »). Il se déduit de son inscription suivante. Cela répond en partie à la question 3.
- La durée de validité n'est pas dans les tableaux (question 2 ouverte).

## Les trois règles (rappel, déjà validées)

1. Tout le monde paie le même prix, celui d'un enfant seul. Le lendemain du stage, le site compte les enfants, lit le barème et rend la différence en avoir.
2. On ne rend jamais plus que ce qui a vraiment été payé. Un bon acheté ou un avoir compte comme payé. Un bon offert par JB ne compte pas.
3. Bons cadeaux et avoirs ne font qu'un : un code, un montant en euros, au nom d'une famille, reçu par mail, déduit de la réservation suivante.

## Le calcul de l'avoir, en une ligne

avoir = ce que la famille a vraiment payé, moins le prix du barème pour le nombre final d'enfants. Zéro si c'est négatif.

- Stage à 4 enfants, barème à 240 € pour 4. Une famille a payé 290 € : avoir de 50 €.
- Même stage, un pilote venu avec un bon offert de 100 € : il a vraiment payé 190 €, moins que 240 €. Avoir de 0 €. JB ne perd rien (le cas soulevé par Yoan).
- Un pilote venu avec un avoir de 50 € et 240 € par PayPal : il a vraiment payé 290 €, avoir de 50 €.

## Ce qui existe déjà et sert tel quel

- La table `bons_cadeaux` : un code lisible au téléphone, un montant, l'acheteur, le bénéficiaire, l'état (payé, utilisé).
- L'achat d'un bon sur le site par PayPal, et son mail.
- L'emploi d'un code à la réservation (`paiement-creer`), mais seulement pour une journée entière.
- Le barème : `tarifs_formules` et `assets/js/tarifs-calcul.js` (frais fixes, frais par enfant, marge, plafond), l'onglet Tarifs pour le régler et le valider. Rien ne le lit encore.

## Ce qui change

1. **Un code a une nature et un solde.** Trois natures : acheté (sur le site ou payé à JB), offert (par JB), avoir (créé par le site après un stage). Le solde baisse à chaque emploi ; un code de 100 € employé pour 50 € garde 50 €.
2. **Un code se déduit de n'importe quel prix.** À la réservation, la famille tape son code : le site déduit le solde, PayPal encaisse le reste. Si le solde couvre tout, pas de PayPal.
3. **Chaque réservation retient ce qui a vraiment été payé** : PayPal, plus les codes achetés et les avoirs. La part d'un code offert est notée à part. C'est ce chiffre que lit le calcul de l'avoir.
4. **Le lendemain du stage**, à 18 h, le site prépare les avoirs de chaque stage de la veille et les présente à JB (mail, écran de son assistant, tableau de bord) : « Stage de Trets du 16 décembre, 4 enfants, 240 € chacun. Avoirs : Lucas 50 €, Emma 50 €. » JB touche « Envoyer » : chaque famille reçoit son code par mail. Il peut corriger le nombre d'enfants avant (un absent).
5. **JB crée un code à la main**, depuis le tableau de bord ou son assistant : montant, pour qui, offert ou payé. Le site affiche le code en gros pour qu'il le recopie sur un bon papier, et propose de l'envoyer par mail si JB a l'adresse.
6. **Le bon cadeau acheté sur le site** devient un montant en euros (le prix d'une journée par défaut), utilisable sur n'importe quel stage.

## Ce que Yoan verra à la fin

- Sur le site : dans la fenêtre de réservation, une case « Code cadeau ou avoir » qui affiche ce qui est déduit et ce qui reste à payer.
- Dans le tableau de bord : un espace Codes (tous les codes, leur solde, à qui) avec « Créer un code » ; sur la fiche d'un stage passé, le bouton « Envoyer les avoirs ».
- Dans le ChatGPT de JB : « crée un bon de 100 € pour Paul Martin », et l'écran des avoirs à envoyer le lendemain d'un stage.
- Dans les boîtes des familles : un mail avec leur code et son montant.

## Découpage

1. Base : nature, solde, part réellement payée sur chaque réservation. Reprise des bons existants (nature acheté, solde = montant s'ils ne sont pas utilisés).
2. La déduction d'un code à la réservation, solde partiel compris (`paiement-creer`, `paiement-valider`), testée dans le bac à sable.
3. Créer un code à la main : tableau de bord et assistant.
4. Les avoirs du lendemain : calcul, présentation à JB, envoi des mails.

Le barème vient des tableaux de JB du 9 décembre ; il se saisit dans l'onglet Tarifs et JB le valide avant qu'il serve.

## Hors de cette fiche

- Le verso du bon papier généré par le site (version karting, à la place de la version voitures de 2024) : proposé à Yoan le 8 décembre, sans réponse.
- Les avoirs déjà promis à la main (Pilote 1 de Trets, 50 € pour le 16 décembre) : créés comme codes à la main par JB, une fois l'étape 3 en ligne.

## À trancher par Yoan

1. **L'envoi des avoirs** : JB confirme d'un geste chaque lendemain de stage (proposé, il peut corriger un absent), ou le site envoie seul.
2. **Durée de validité** : aucune, comme les bons aujourd'hui (règle de JB dans la FAQ), ou un an pour les avoirs.
3. **Un code employé par une autre famille** : autorisé (un avoir se donne comme un bon), ou réservé à la famille à qui il a été envoyé.

## 11 décembre 2026 : JB clôture lui-même, le site le lui rappelle

Yoan : « pour les événements passés, mon père devrait être notifié pour qu'il le fasse lui-même ». Un stage passé (60 derniers jours), non clôturé, au prix du barème, avec des inscrits confirmés, apparaît : dans le mail du soir (`resume-quotidien.js`, chaque soir jusqu'à la clôture), sur l'écran d'accueil de son ChatGPT (bouton « Clôturer et faire les avoirs ») et dans « Aujourd'hui » du tableau de bord. Fonction commune `aCloturer()` dans `_avoirs.js`. Premier cas : Trets, 9 décembre (Gabriel Delfaux et Gustave Palumbo, 290 € chacun, corrigés le 11 décembre d'après le vocal de JB) : 50 € d'avoir chacun.
