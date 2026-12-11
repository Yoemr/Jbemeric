# Socle voiture : dates, calendrier, FAQ, avis

**Ouvert le** : 11 décembre 2026 (D-245). **Statut** : validée par Yoan le 11 décembre, construction en cours.

**Réponses de Yoan (11 décembre)** :
1. Voiture portée par la formule : oui, **à revalider après les essais**.
2. Onglet « Track-days » : tout passe dans l'Agenda.
3. Calendrier posé sur `evenements.html`.
4. Étiquettes `stages` et `trackdays`.
5. Questions pour JB : envoyées telles quelles, tâche n° 15 (mail parti).

Ce qui sert à la fois aux futures pages Stages et Track days, et à l'offre amateur de Coaching. Aucune page, section ni entrée de menu n'est créée ici.

---

## 1. Ce qui existe (mesuré le 11 décembre)

- **Dates voiture en base** : 13 lignes dans `events`, **toutes passées** (avril à octobre 2026). Leur type est du texte libre (« Track-Day GT & Tourisme », « Caterham · Voiture perso », « Stage 206 S16 »…), aucune ne pointe une formule. Rien ne dit qui fournit la voiture.
- **Formules** : 9, dont 4 karting et 3 coaching. Aucune formule voiture. La contrainte `formules_nature_check` ne connaît pas « voiture ».
- **Deux façons de créer une date** dans le tableau de bord : l'onglet karting (modèle, formule, plusieurs jours d'un coup, réservation et avoirs) et l'ancien onglet « Track-days » (`gestion-evenements.js`, type en texte libre, slug, mode d'engagement).
- **Deux calendriers** : `dates.js` (karting, à jour, filtres Enfant / Adulte, réservation `boutique.js`) et `track-render.js` sur `evenements.html` (ancien, sans filtre voiture, porte les 5 fautes de l'audit).
- **FAQ et avis** : les étiquettes connues sont academie, coaching, evenements, groupes. FAQ voiture actuelle : 4 questions « evenements » et une commune avec coaching.
- **Ancien calendrier WordPress** (relu ce jour) : dates futures à Lédenon (18 décembre), au Luc en voiture perso (12 décembre), à Alès en 206 S16 ou voiture perso (7 dimanches de 2027), à Ventabren en voiture pour enfant dès 8 ans (février et mai 2027). Aucun prix.

## 2. Ce qui est proposé

### 2.1 Une seule façon de créer une date, celle du karting

Une date voiture devient une date comme une autre : une ligne de `events` qui pointe une **formule**. JB la crée depuis l'Agenda, avec ses modèles, exactement comme ses journées karting. L'onglet « Track-days » (texte libre) disparaît du tableau de bord une fois ses usages repris.

### 2.2 La voiture, portée par la formule

Une colonne `voiture` sur `formules` : `fournie` ou `perso` (vide pour le karting et le coaching seul). Nouvelle nature `voiture` dans la contrainte. Exemples de formules, à nommer et chiffrer par JB :

| Formule | Voiture |
|---|---|
| Stage de pilotage en 206 S16 | fournie |
| Stage de pilotage en Caterham | fournie |
| Journée circuit avec votre voiture, coaching de JB | perso |

Un même jour au même circuit, l'ancien site proposait soit le stage soit la voiture perso : ce sont deux dates en base, que JB crée d'un geste (une date, deux formules cochées).

### 2.3 Un seul calendrier, `dates.js`, étendu

- Nouvel attribut de la liste : `data-dates-voiture="fournie|perso"` (vide : les deux). Le filtre se fait sur la formule, plus sur un mot du type.
- Filtres à l'écran **Voiture fournie / Votre voiture** quand la liste mêle les deux, sur le même modèle que Enfant / Adulte (code commun, pas une copie).
- La carte affiche « Voiture fournie » ou « Votre voiture ».
- Réservation par `boutique.js`, comme le karting.

C'est cette même brique que poseront plus tard les pages Stages (`fournie`), Track days (`perso`) et l'offre amateur de Coaching (`perso`, trois dates).

### 2.4 `evenements.html`, page masquée

Remplacer `track-render.js` par `dates.js` sur cette page, pour que le calendrier voiture soit visible et testable. Cela fait tomber les 5 fautes de l'audit. `track-render.js`, `track.css` et `events.html` deviennent sans usage : leur suppression vous sera demandée fichier par fichier. **À trancher avec la conversation Paddock / Événements** si la page garde le calendrier ; sinon je le pose seulement en essai.

### 2.5 FAQ et avis

- Deux étiquettes nouvelles dans les contraintes `faq_tags_connus` et `avis_tags_connus`, et dans `gestion-vocabulaire.js` : `stages` et `trackdays`. Une question peut porter les deux.
- Avis : une règle `voiture` dans `avis.js`, l'inverse de la règle karting (les avis Google qui parlent de voiture ou de circuit auto).
- Les questions existantes « evenements » sont reprises, pas réécrites. Les réponses manquantes viennent de JB (section 4).

## 3. Ce que vous verrez

- Dans le tableau de bord de JB : une date voiture se crée depuis l'Agenda, comme une date karting.
- Sur `evenements.html` (masquée, visible connecté ou sur le site d'essai) : un calendrier voiture avec les filtres Voiture fournie / Votre voiture, alimenté par une ou deux dates d'essai.
- Rien de changé pour le public.

## 4. Questions pour JB (texte à valider avant de créer la tâche)

1. Les dates de l'ancien calendrier sont-elles toujours vraies : Le Luc le 12 décembre, Lédenon le 18 décembre, Alès les sept dimanches de 2027, Ventabren les 6 et 7 février et 1er et 2 mai 2027 ?
2. Quelles voitures pouvez-vous fournir aujourd'hui, et sur quels circuits (206 S16, Caterham, autre) ?
3. Prix d'un stage en voiture fournie, et d'une journée avec la voiture du client : par circuit, à la journée, à la demi-journée ?
4. Combien de places par date, voiture fournie et voiture perso ?
5. Ce qui est compris : essence, pneus, casque, repas, assurance, vidéo ?
6. Ventabren « dès 8 ans en voiture » : c'est votre offre ou celle d'une autre école ?

## 5. Ce qui attend votre décision

1. Le modèle : voiture portée par la formule, nouvelle nature `voiture`.
2. La fin de l'onglet « Track-days » du tableau de bord au profit de l'Agenda.
3. Le calendrier posé sur `evenements.html` (ou en essai seulement, selon la conversation Paddock).
4. Les étiquettes `stages` et `trackdays` pour FAQ et avis.
5. Le texte des questions pour JB.
