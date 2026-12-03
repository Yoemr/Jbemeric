# Réservation karting : un site d'essai et le vrai, en parallèle

3 décembre 2026. Demande de Yoan : « on garde le setup pour tester et on fait en parallèle le vrai setup pour que ça marche, car c'est en ligne ». À valider par Yoan avant tout code.

## Ce que Yoan verra à la fin

- **jbemeric.com** : les vraies dates de JB, payées par le vrai PayPal de JB. L'argent arrive sur son compte.
- **essai--jbemeric-site.netlify.app** (ouvert sans connexion pour que Claude puisse tester ; Netlify l'interdit aux moteurs de recherche, et les paiements y sont factices) : le même site, avec des dates d'essai et le PayPal de test (faux comptes acheteur, aucun argent réel).
- **Le tableau de bord de JB** : uniquement les vraies réservations. Les essais n'y apparaissent pas.

## L'état aujourd'hui

- Aucune date à venir dans la base (15 dates, toutes passées) : personne ne peut réserver sur jbemeric.com.
- PayPal en mode test partout (`PAYPAL_ENV = sandbox`).
- Une seule base Supabase pour tout.

## Comment

1. **Netlify, deux réglages selon le contexte.** En production : `PAYPAL_ENV = live` et les identifiants PayPal réels de JB. Sur les versions d'essai (branche `essai`) : `sandbox` et les identifiants de test actuels. Netlify sait donner une valeur différente par contexte ; rien à dupliquer.
2. **Une marque « essai » dans la base.** Colonne `essai` (oui/non) sur `events`, `inscriptions` et `bons_cadeaux`. Une date d'essai n'est jamais lue par le public (règle de sécurité Supabase : `visible_site = true` et `essai = false`). Elle ne prend donc jamais place sur la page d'accueil ni dans le calendrier du vrai site.
3. **Les fonctions de paiement tiennent la séparation.** En mode réel, elles refusent une date d'essai. En mode test, elles n'acceptent que des dates d'essai, et marquent « essai » ce qu'elles écrivent. Un paiement de test ne peut donc jamais consommer une vraie place, et un vrai paiement jamais viser une fausse date.
4. **Le site d'essai lit ses dates par une fonction** (`dates-essai`, active seulement hors production), puisque le public ne peut pas les lire. Seul `dates.js`, le bloc de réservation, change : sur une autre adresse que jbemeric.com, il demande les dates à cette fonction.
5. **Le tableau de bord masque les essais** par défaut.

## Ce qu'il faut à JB pour le réel

- Un compte **PayPal Business** à son nom (celui de l'ancienne boutique WooCommerce, s'il existe encore), et une application **Live** créée sur developer.paypal.com : son identifiant et son secret, collés par Yoan dans Netlify (contexte production seulement).
- **Ses vraies dates et ses prix**, saisis dans son tableau de bord.

## Ordre

1. Code et base (essai), éprouvés en local puis sur la branche `essai`, parcours complet en sandbox.
2. Réglages Netlify par contexte (je fais les valeurs publiques, Yoan colle les secrètes).
3. Le jour où JB a son application PayPal Live et ses dates : une mise en ligne, un achat réel à petit prix pour contrôle, remboursé ensuite.

## Hors de cette fiche

Les pages CE, Colonies, Compétition. Le contenu des pages karting.

## Avancement, 3 décembre 2026

Validée par Yoan (« je valide, il faut le faire nous-mêmes en urgence »).

- Base : colonne `essai` sur `events`, `inscriptions`, `bons_cadeaux` ; règles de lecture du public et de JB réécrites (`outil-dev/migrations/2026-12-03-reservation-essai.sql`). Contrôle fait par la lecture publique : une date d'essai est invisible, la même sans la marque apparaît.
- Fonctions : le mode se déduit du site (`CONTEXT` de Netlify). Production exige `PAYPAL_ENV = live`, toute autre version `sandbox` ; sinon la boutique se déclare fermée et le bouton mène au formulaire de contact. En essai, JB ne reçoit aucun mail, le testeur reçoit le sien avec [ESSAI] dans l'objet. Nouvelle fonction `dates-essai`, muette en production.
- Deux dates d'essai en base : 15 juin 2027 (enfant) et 16 juin 2027 (adulte), 195 €, 8 places, Brignoles.
- Branche `essai` poussée ; protection par connexion Netlify retirée des versions hors production du projet `jbemeric-site`.
- **Conséquence immédiate sur jbemeric.com** : tant que la production est en `sandbox`, la boutique y est fermée (bouton vers le formulaire de contact). C'est voulu : aucune vente réelle sans PayPal réel.
