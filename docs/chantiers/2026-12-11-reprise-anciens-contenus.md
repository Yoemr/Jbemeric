# Reprendre sur le site tout ce que JB a écrit ailleurs

**11 décembre 2026. Lancé par Yoan. Ancien blog unblog repris (D-251) ; en attente des réponses de JB (tâche 16).**

## 1. Ce que Yoan veut

Tout rassembler sur le nouveau site : anciens forums, dossiers techniques, anciens sites.

## 2. Inventaire au 11 décembre

| Source | État | Repris ? |
|---|---|---|
| Blog de l'ancien site (ancien.jbemeric.com, 30 articles, 2018 à 2026) | lisible par l'API WordPress | 29 sur 30 dans la table `docs`, rubrique Articles du Paddock. Manque « Le rallye de Monte Carlo » (2020) |
| Pages de l'ancien site (une trentaine : circuits, palmarès, vidéos, livre d'or, partenaires, liens, voitures) | lisibles | pages karting redirigées (chantier référencement) ; le reste non repris |
| Ancien blog `emericjb.unblog.fr` | le site n'existe plus ; copies archive.org recopiées par Claude Bureau dans un Google Docs privé de Yoan (« Anciens contenus JB, archive.org ») | 47 articles en base, rubrique Archives, 18 publiés (D-251). Pages fixes (Présentation, L'équipe, Palmarès, Nos circuits…) non reprises : matière pour la page de JB et le palmarès |
| Page du club sur pilotedudimanche.net | le site refuse tout visiteur ; texte recopié dans le même Google Docs | non repris |
| Anciens forums | **aucun trouvé** sur Google (recherches du 11 décembre) | question à JB (tâche 16) |
| Dossiers techniques | inconnus | question à JB (tâche 16) |

**Les 29 sujets du forum** n'étaient pas un ancien forum : des copies des articles du blog, créées en avril 2026. Cachés le 11 décembre (Yoan), rien d'effacé.

**22 lignes de `docs` sans adresse** (« Analyse télémétrie », « Géométrie châssis GT »…) : textes d'avril 2026, invisibles sur le site (le Paddock n'affiche que les articles qui ont une adresse). Origine inconnue, à juger.

## 3. Où ça arrive

- Un article ou un dossier technique : la table `docs`, rubrique Articles du Paddock.
- Un échange de forum : la table `forum_threads`, réponses dans `forum_replies`.
- Une page de l'ancien site : la page du nouveau site qui traite le sujet, avec une redirection 301 de l'ancienne adresse.

## 4. Questions

Posées à Yoan une par une, réponses notées ici.

1. Anciens forums : Google, puis JB (tâche 16).
2. Les 23 copies d'articles du forum : cachées.
3. Accès aux deux sites : ouvert, mais les deux sont morts ; archive.org par Claude Bureau.
4. Publication : tout ranger caché, publier une sélection.
5. Sélection : les quatre groupes proposés, 18 articles.

## 5. Reste à faire

- Réponses de JB (tâche 16) : forums, autres sites, dossiers techniques.
- « Le rallye de Monte Carlo » (2020), seul article de l'ancien WordPress absent des Articles.
- Les pages fixes du blog et la page du club : matière pour la page de JB et le palmarès, à décider.
- Les 22 lignes de `docs` sans adresse, d'avril 2026 : à juger.
- Les articles des Articles enregistrés en texte brut (sans paragraphes) s'affichent en un seul bloc : à vérifier.


## Retours de JB, 11 décembre 2026 au soir (tâches 16, 19, 20)

- **Tâche 16, faite.** JB a retrouvé l'accès à un second blog, `moniteurdepilotageautomobile.unblog.fr`. **Unblog ferme le 31 décembre 2026** ; téléchargement des archives possible jusqu'au 31 janvier 2027, redirections jusqu'au 28 février 2027. JB a déjà téléchargé deux fichiers le 11 décembre (export WordPress et sauvegarde complète), dans les Téléchargements de son ordinateur ; il prévoit de les partager par OneDrive. Contenu non vérifié. JB n'a pas tenu de forum ; Pilote du Dimanche ne lui appartient pas ; ses cours de pilotage sont sur l'ancien site WordPress ; ses archives techniques sont sur OneDrive.
- **Tâche 19, acceptée mais bloquée.** L'assistant ChatGPT de JB n'arrive pas à ouvrir les dix pages d'essai des articles, et aucune de ses actions ne lit le Paddock ni ne change la visibilité YouTube. Relecture à reprendre par un autre moyen (texte des articles dans le message, ou action de lecture).
- **Tâche 20, choix faits par JB** (pas encore appliqués) : garder Stage en voiture personnelle à Lédenon, La copropriété, Challenge JB EMERIC Résultats, Cadeau, Relations publiques, Devenez partenaire de la saison, Voiture idéale pour circuit Ventes, Coaching en pilotage automobile, Challenge Sessions à Brignoles, Du simulateur à l'auto (10) ; masquer Sorties circuits juin et juillet 2018, Nouveau site JB EMERIC 2018, Newsletter 2023, Circuits automobiles Newsletter 2020, Du kart à l'auto, Le sport auto pour tous (6). À actualiser avant publication : challenges 2027, copropriété, véhicules et pièces à vendre, vidéo à 49,99 €, offres et tarifs.
