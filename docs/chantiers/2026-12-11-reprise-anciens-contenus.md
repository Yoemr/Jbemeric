# Reprendre sur le site tout ce que JB a écrit ailleurs

**11 décembre 2026. Lancé par Yoan (« on le lance maintenant »). Inventaire fait, questions en cours, rien de transféré.**

## 1. Ce que Yoan veut

Tout rassembler sur le nouveau site : anciens forums, dossiers techniques, anciens sites.

## 2. Inventaire au 11 décembre

| Source | État | Repris ? |
|---|---|---|
| Blog de l'ancien site (ancien.jbemeric.com, 30 articles, 2018 à 2026) | lisible par l'API WordPress | 29 sur 30 dans la table `docs`, rubrique Articles du Paddock. Manque « Le rallye de Monte Carlo » (2020) |
| Pages de l'ancien site (une trentaine : circuits, palmarès, vidéos, livre d'or, partenaires, liens, voitures) | lisibles | pages karting redirigées (chantier référencement) ; le reste non repris |
| Ancien blog `emericjb.unblog.fr` | bloqué par le réseau de cette conversation | non |
| Page du club sur pilotedudimanche.net | bloquée par le réseau | non |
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
