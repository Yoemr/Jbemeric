// gestion-vocabulaire.js : les listes que plusieurs onglets partagent.
//
// ── Pourquoi ce fichier ─────────────────────────────────────────────────────
// Deux listes étaient recopiées. `PAGES` dans `gestion-faq.js` et
// `gestion-avis.js`, `MODES` dans `gestion-evenements.js` et maintenant dans
// `gestion-veille.js`. Deux copies d'un même vocabulaire finissent par
// diverger, et ce projet l'a déjà payé trois fois avec la FAQ.
//
// Ces listes ne sont pas de la présentation, ce sont des mots du métier. Elles
// vivent donc en un seul endroit, et chaque onglet y puise.
//
// ── Ce qui doit rester identique à la base ──────────────────────────────────
// `PAGES` doit correspondre aux contraintes `faq_tags_connus` et
// `avis_tags_connus`. `MODES` doit correspondre à la contrainte `mode` de la
// table `events`. Un mot absent de la contrainte serait refusé à
// l'enregistrement, sans que JB comprenne pourquoi.
//
// Ce fichier se charge avant les onglets.

window.JBE_VOCABULAIRE = {

  // Les pages qui portent un bloc FAQ ou un bloc d'avis. Règle de Yoan du
  // 9 août : le tag se crée sur la page où on insère le bloc, pas pour les
  // sous-pages, ce sont les mêmes questions. Les trois pages de l'Académie
  // portent donc le tag du parent.
  PAGES: [
    { valeur: 'academie',   titre: 'Académie' },
    { valeur: 'coaching',   titre: 'Coaching' },
    { valeur: 'evenements', titre: 'Événements' },
    { valeur: 'groupes',    titre: 'Groupes' },   // 10 décembre 2026, page Groupes (D-243)
  ],

  // Ce que JB loue ce jour-là. C'est ce qui décide de ce que la page
  // d'événement propose au visiteur, et plus tard du calcul du prix.
  MODES: [
    { valeur: '',         titre: 'Non renseigné' },
    { valeur: 'entier',   titre: 'JB loue le circuit, il vend tout' },
    { valeur: 'box',      titre: 'Box partagé sur la journée d\'un autre' },
    { valeur: 'coaching', titre: 'Coaching seul, JB se déplace' },
    { valeur: 'greffe',   titre: 'Greffé, frais partagés' },
    { valeur: 'moniteur', titre: 'Moniteur loué par une autre école' },
  ],
}

// ── Les quatre espaces du tableau de bord (5 décembre 2026) ─────────────────
// Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md. L'ordre ici
// est l'ordre à l'écran ; le premier s'ouvre au démarrage.
JBE.espace({ cle: 'aujourdhui', titre: 'Aujourd\'hui', icone: '◉' })
JBE.espace({ cle: 'agenda',     titre: 'Agenda',       icone: '▦' })
JBE.espace({ cle: 'clients',    titre: 'Clients',      icone: '☺' })
JBE.espace({ cle: 'reglages',   titre: 'Réglages',     icone: '⚙' })

// ── Les listes tirées de la base, partagées par les dates et les modèles ────
// Des tableaux vivants : un champ « choix » qui les reçoit voit les valeurs
// arriver sans être redéclaré. `pret` se résout quand les deux sont chargées.
;(function (V) {
  V.STATUTS_DATE = [
    { valeur: 'Open',      titre: 'Ouvert aux réservations' },
    { valeur: 'Full',      titre: 'Complet' },
    { valeur: 'Potential', titre: 'En préparation' },
    { valeur: 'Draft',     titre: 'Brouillon' },
  ]
  V.FORMULES = [{ valeur: '', titre: 'Chargement…' }]
  V.PAR_FORMULE = {}
  V.CIRCUITS = [{ valeur: '', titre: 'Chargement…' }]
  V.PAR_CIRCUIT = {}
  var f = JBE.requete('formules?select=id,libelle,prix_conseille,places_defaut&nature=in.(karting,groupe)&actif=eq.true&order=ordre.asc')
    .then(function (l) {
      V.FORMULES.length = 0
      V.FORMULES.push({ valeur: '', titre: 'Choisir une formule' })
      l.forEach(function (x) { V.PAR_FORMULE[x.id] = x; V.FORMULES.push({ valeur: x.id, titre: x.libelle }) })
    })
    .catch(function () { V.FORMULES[0] = { valeur: '', titre: 'Formules injoignables' } })
  var c = JBE.requete('circuits?select=id,nom&order=nom')
    .then(function (l) {
      V.CIRCUITS.length = 0
      V.CIRCUITS.push({ valeur: '', titre: 'Aucun circuit' })
      l.forEach(function (x) { V.PAR_CIRCUIT[x.id] = x; V.CIRCUITS.push({ valeur: x.id, titre: x.nom }) })
    })
    .catch(function () { V.CIRCUITS[0] = { valeur: '', titre: 'Circuits injoignables' } })
  V.pret = Promise.all([f, c])
})(window.JBE_VOCABULAIRE)
