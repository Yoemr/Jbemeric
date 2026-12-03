# Avis Google et TripAdvisor, en direct et gratuits

29 novembre 2026. Suite de D-219 (fonction `avis-google`, 12 novembre).

**Règle de Yoan** : de vrais avis, lus automatiquement, un clic mène à l'original, et on ne paie jamais rien. Aucune carte d'exemple, aucun avis écrit à la main.

## Ce que le visiteur verra

Sur l'Académie (seule page retenue pour l'instant, Yoan reverra la question) :

1. **La note Google** : « 4,7 ★ · 38 avis Google · tous les avis », lien vers la fiche.
2. **Les avis Google qui parlent de karting** (filtre `kart` déjà en place), nom, date, étoiles, texte. Un clic ouvre la fiche Google.
3. **Le widget officiel TripAdvisor « Extraits d'avis »** : note 4,8, classement n°1 à Aubagne, titres des derniers avis, lien vers TripAdvisor.
4. **Sans réponse de Google** : seulement les liens vers les deux fiches. Plus jamais de cartes d'exemple.

Trustpilot : pas affiché (un seul avis, 5 étoiles, mais Trustpilot affiche 3,7 faute de volume).

## Ce qui se fait maintenant, sans attendre Google

- Retirer les trois cartes d'exemple « [Vrai avis Google d'un parent…] » de l'Académie et de l'accueil. Elles sont visibles aujourd'hui.
- Accueil : le bandeau « Avis vérifiés · Google et Trustpilot » devient « Avis vérifiés · Google ». Le bloc reste en place, il n'affiche rien tant qu'il n'a pas de vrais avis.
- Lien TripAdvisor : la fiche Gémenos (`g488288`) remplacée par la fiche Aubagne (`g644128`), dans `site-data.js` et l'Académie.
- Lien Google : la fiche `https://www.google.com/maps?cid=13338509783129353695` dans `site-data.js`.
- Widget TripAdvisor posé sur l'Académie, dès que Claude Bureau a rapporté son code.
- Politique de confidentialité : une ligne sur le widget TripAdvisor (script chargé depuis TripAdvisor), exigée par leurs conditions.
- Les trois avis saisis à la main dans la table `avis` sortent du site quand les avis Google arrivent (`visible = false`, aucune suppression).

## Google : API Business Profile, pas Places

| | Places API (D-219, code écrit) | API Business Profile (retenue) |
|---|---|---|
| Carte bancaire | obligatoire | aucune |
| Avis | 5, choisis par Google | tous (38) |
| Clic | l'avis précis | la fiche Google |

- Demande d'accès envoyée le 29/11/2026, n° 6-6149000041857, projet Google Cloud `jb-emeric-site` (n° 152948714377), compte yoan.emeric@gmail.com. Réponse attendue sous 7 à 10 jours ouvrés. Rappel programmé le 10 décembre. Ne pas renvoyer de demande.
- Fiche Google Business **validée** (constat du 30 novembre : 100 %, « Vous gérez cette fiche », plus de bandeau).
- Application OAuth `JB EMERIC site` **en production** le 30 novembre (portée `business.manage`, non sensible, aucune validation Google). Branding : `jbemeric.netlify.app` et sa page de confidentialité, à passer en `www.jbemeric.com` après la migration. Variables Netlify : `GOOGLE_CLIENT_ID` ordinaire, `GOOGLE_CLIENT_SECRET` et `GOOGLE_REFRESH_TOKEN` en valeurs secrètes (la portée Functions seule est payante chez Netlify).
- **Code prêt le 29 novembre** : `avis-google` lit l'API Business Profile dès que `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` et `GOOGLE_REFRESH_TOKEN` sont dans Netlify, et retombe sur Places sinon. Éprouvé sur de fausses réponses de Google (deux pages d'avis, traductions, choix de la fiche par son nom, contrôle négatif fait) ; la forme réelle des réponses ne se vérifiera qu'une fois l'accès accordé. Lecture **une fois par semaine**, gardée sept jours par Netlify.
- Le client OAuth doit être publié « en production » dans Google Cloud : en mode test, Google périme le jeton au bout de sept jours.
- Si Google refuse : Places API, avec la carte, plafond 10 requêtes par jour et alerte budgétaire à 1 €.

## TripAdvisor

Rendu vérifié le 29 novembre sur le site d'essai, mobile et bureau : note, classement n°1 à Aubagne, cinq derniers titres d'avis sur l'Académie ; bouton « Lire les avis » sur l'accueil.


L'API Content a été retirée le 31 août 2026 au profit de « Terra », sans gratuité mensuelle ni arrêt automatique : refusée. Widget officiel gratuit à la place. Fiche n° 12031338.

## La fiche Google Business, textes à proposer (piste 2)

À coller une fois la fiche validée. Validés par Yoan le 29 novembre ; « débriefing vidéo » et « des centaines d'élèves » restent à confirmer par JB.

- **Horaires** : « Sur rendez-vous » à la place de « Ouvert 24h/24 ».
- **Service « Les Véhicules »** : à retirer, le parc n'existe plus.
- **Lien Twitter** ajouté par Google : à retirer s'il n'est pas à JB.
- **Site web** : `https://www.jbemeric.com/` reste jusqu'au transfert du nouveau site sur ce domaine.
- **Description** (proposition, 750 caractères au plus) :

> Jean-Baptiste Emeric enseigne le pilotage depuis 1989. Diplômé BPJEPS sport automobile et karting, il forme lui-même chaque élève : enfants dès 7 ans, adolescents et adultes, débutants ou pilotes qui visent la compétition. Karting à la journée sur le circuit de Brignoles, coaching sur votre voiture et sur le circuit de votre choix, accompagnement en course. Chaque session commence par un briefing et se termine par un débriefing vidéo. 37 ans d'enseignement, un palmarès de pilote et une méthode transmise à des centaines d'élèves. Réservation et dates sur le site.

Les faits de cette description viennent du site (âges, Brignoles, 37 ans) et de la fiche elle-même (BPJEPS, 1989). « Débriefing vidéo » et « des centaines d'élèves » sont à confirmer par JB.

## Hors de cette fiche

Afficher les avis sur d'autres pages que l'Académie. Trustpilot. L'inventaire des avis pour en tirer des textes (piste 3), possible dès que l'API Business Profile donne les 38 avis.

## Mise en service, 3 décembre 2026

Accès à l'API Business Profile accordé par Google le 30 novembre (projet 152948714377, quota 300 requêtes par minute). « Google My Business API » activée par Yoan le 3 décembre. La fonction `avis-google` rend la note (4,7), le nombre (38) et 32 avis avec texte ; 5 parlent de karting et s'affichent sur l'Académie et l'accueil. Note arrondie à un chiffre (Google la rend en flottant). Les 3 avis saisis à la main dans la table `avis` passent en `visible = false`, sans suppression (décision du 29 novembre). Le rappel du 10 décembre est retiré.

Règle d'affichage, Yoan le 3 décembre : **l'Académie et l'accueil gardent le filtre karting** (après un malentendu : le filtre avait été retiré une heure). Le bouton « Afficher les N autres avis » reste en place pour toute liste de plus de 6 avis (`data-avis-max`).

## Fiche Google Business, 3 décembre 2026 (soir)

Après la réponse de JB (horaires de contact distincts des jours de stage, zones de Brignoles à Aix) :
- **Horaires** : lundi à dimanche, 8 h à 20 h (avant : lundi à samedi 7 h à 19 h, et à l'origine « 24 h/24 »).
- **Adresse** : reste visible. Google l'impose pour la catégorie « École de pilotage » (impossible de la masquer sans changer de catégorie).
- **Zones desservies** (20 au plus) : Nîmes, Avignon et le doublon « 13090 Aix-en-Provence » retirés ; Brignoles, Trets et Le Rove ajoutés.
- **Description** : dernière phrase remplacée par « Stages tous les jours de la semaine, y compris le dimanche, sur réservation. » (693 caractères sur 750).
Modifications en attente de validation par Google.
