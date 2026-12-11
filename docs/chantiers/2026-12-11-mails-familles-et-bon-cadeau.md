# Mails aux familles et bon cadeau en PDF

11 décembre 2026. Deux demandes validées par Yoan le 11 décembre : le rappel la veille et la demande d'avis (annoncés dans `2026-11-10-boutique.md`), le verso karting du bon papier joint en PDF (proposé le 8 décembre, `2026-12-09-bons-et-avoirs.md`). Fiche présentée à Yoan le 11 décembre ; « Continue » : construite avec les propositions de la fiche (D-246).

## 1. Les deux mails automatiques

**Qui les reçoit** : les familles des inscriptions payées ou confirmées du stage, hors essais. Un seul mail par adresse, même pour deux enfants (règle déjà en place pour « Écrire aux familles »).

**Quand** : une fonction planifiée tourne chaque jour à 17 h (16 h UTC) (heure de Gémenos en hiver). Elle envoie le rappel des stages du lendemain et la demande d'avis des stages de la veille. Chaque stage garde la date d'envoi : aucun mail ne part deux fois.

**Ce que JB voit** : rien à faire. Une ligne dans son mail du soir : « Rappel parti à 3 familles pour le stage de demain au Rove ».

### Le rappel, la veille

Objet : *Demain, votre journée karting au Circuit du Rove*

> Bonjour,
>
> C'est demain : **Karting enfant, la journée, lundi 21 décembre, Circuit du Rove.** Pilote : Lucas.
>
> | | |
> |---|---|
> | Rendez-vous | 10 h, fin vers 18 h |
> | Lieu | Circuit du Rove (lien Google Maps) |
> | À apporter | des chaussures fermées, une tenue adaptée à la météo, des boissons et un goûter |
> | Fourni | le kart, le casque, la combinaison et les gants, le repas du midi |
>
> Un empêchement ou un retard ? Appelez JB au 06 60 18 87 87.
>
> À demain sur la piste,
> Jean-Baptiste Emeric

### La demande d'avis, le lendemain

Objet : *Merci pour la journée de lundi*

> Bonjour,
>
> Merci d'être venus au stage de lundi au Circuit du Rove.
>
> Si la journée vous a plu, quelques mots sur Google aident d'autres familles à trouver JB. Une minute suffit :
>
> **[ Laisser un avis sur Google ]** (le lien de la fiche Google déjà employé sur le site)
>
> Une remarque ? Répondez à ce mail, JB le lit.
>
> Merci,
> Jean-Baptiste Emeric

## 2. Le bon cadeau en PDF

Une feuille A4 en paysage à plier en deux comme une carte, imprimable sur n'importe quelle imprimante (pas besoin de recto verso). Pliée, elle se retourne comme une page et les deux faces se lisent à l'endroit :

- **Moitié droite, le recto** : fond noir, logo JB EMERIC, « BON CADEAU » en jaune, « Stage de pilotage karting avec Jean-Baptiste Emeric ».
- **Moitié gauche, le verso karting** : la formule et le montant (« Karting enfant, la journée, 195 € »), pour qui, de la part de qui, le mot de l'acheteur, le code en grand, puis la marche à suivre : « Sur jbemeric.com, choisissez une date, touchez Réserver et saisissez ce code. Son montant est déduit du prix. Sans durée de validité. Une question : 06 60 18 87 87. »

Le PDF est joint au mail de l'acheteur après le paiement, et à celui d'un bon créé par JB quand il donne une adresse. Les avoirs n'en ont pas (ce n'est pas un cadeau).

L'ancien verso (Ferrari, Porsche, baptême) disparaît. Le recto est refait proprement à partir du logo, plutôt que repris du scan.

## Ce que Yoan verra

- Sur le site d'essai : un bon acheté avec le PayPal de test arrive dans sa boîte avec le PDF joint.
- Sur le site d'essai, par une adresse d'essai : le rappel et la demande d'avis d'un stage d'essai, reçus chez lui avec [ESSAI] dans l'objet.
- En ligne, rien de visible sur les pages : les familles reçoivent les mails.

## Comment c'est construit

- Une fonction planifiée `mails-familles.js`, sur le modèle de `resume-quotidien.js`. Deux colonnes sur `events` : `rappel_le` et `avis_le`.
- Le PDF est fabriqué par le site lui-même, sans bibliothèque à installer (polices standard du PDF, logo en image).
- Brevo joint le PDF au mail. Rien ne change pour le paiement : un échec du PDF n'empêche jamais le mail de partir, sans pièce jointe.

## À trancher par Yoan

1. **L'heure du rendez-vous.** La base n'a pas d'heure par stage : le mail de confirmation dit « de 10 h à 18 h » pour tous. Or le stage de Trets du 9 décembre était à 14 h 45. Je propose une case « Heure de rendez-vous » dans la fiche du stage du tableau de bord, préremplie à 10 h. Sinon le rappel dit « de 10 h à 18 h » comme la confirmation.
2. **Le texte « À apporter » et « Fourni »** ci-dessus, recopié des pages du site (Académie, FAQ karting). À valider, surtout le casque, la combinaison et les gants fournis.
3. **La demande d'avis** : à toutes les familles, ou seulement après la clôture du stage par JB (il peut alors retirer une famille mécontente). Je propose à toutes, le lendemain.
4. **Le bon de JB à imprimer** : un bouton « Imprimer le bon » dans le tableau de bord quand JB crée un code, au lieu de le recopier à la main. Hors de la demande, je ne le fais que sur accord.

## Construit le 11 décembre 2026 (D-246)

Réponses de Yoan, posées une par une le 11 décembre : (1) case « Heure de rendez-vous » gardée, 10 h par défaut ; (2) « À apporter » et « Fourni » : Yoan demande à JB, texte tel quel en attendant (constantes `A_APPORTER` et `FOURNI` de `_emails.js`) ; (3) avis à toutes les familles le lendemain ; (4) bouton « Imprimer le bon » : oui.

- Base : `events.heure_rdv` (10 h par défaut ; Trets du 9 décembre à 14 h 45), `rappel_le`, `avis_le`. Migration `outil-dev/migrations/2026-12-11-mails-familles.sql`, appliquée.
- Fonctions : `mails-familles.js` (planifiée, 16 h UTC), `mails-familles-essai.js` (site d'essai seulement), `_bon-pdf.js` et ses données `_bon-pdf-donnees.js` ; `_emails.js` : `rappelVeille`, `demandeAvis`, pièce jointe du bon dans `cadeau` et `code` (sauf avoirs) ; mail du soir de JB : « Rappel parti à N familles ».
- Tableau de bord : « Heure de rendez-vous » dans le formulaire d'une date, affichée sur la fiche du stage de l'Agenda, copiée par « Le même, une semaine après ».
- Essai sur le site d'essai : `/.netlify/functions/mails-familles-essai?quoi=rappel&date=2027-06-15` (ou `quoi=avis`) envoie à l'adresse d'essai seulement.
- « Imprimer le bon » : dans Clients, Bons et avoirs, juste après « Créer un code » et sur chaque bon (pas les avoirs). Il télécharge le même PDF que celui des mails (`avoirs.js`, action `pdf`, réservée à l'administrateur). Parcours « Bons et avoirs » étendu ; contrôle négatif fait (bouton retiré, le parcours échoue).
