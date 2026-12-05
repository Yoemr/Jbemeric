// gestion-modeles.js : les modèles de dates, dans l'espace Réglages.
//
// Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md. Yoan :
// « des templates déjà pré-remplis pour faire gagner du temps à mon père, par
// circuit, et plus d'options peut être intéressant. » Un modèle porte tout ce
// qu'une date sait porter ; « Nouvelle date » dans l'Agenda le recopie, JB ne
// choisit plus que le ou les jours. Changer un modèle ne touche jamais aux
// dates déjà créées : elles en ont reçu une copie.

;(function () {
  var V = JBE_VOCABULAIRE

  JBE.onglet({
    cle:   'modeles',
    titre: 'Modèles de dates',
    espace: 'reglages',
    table: 'modeles_dates',
    tri:   'ordre.asc',

    nommer: function (l) { return 'le modèle « ' + l.nom + ' »' },
    vide: 'Aucun modèle. « Nouveau » en crée un : un circuit, une formule, un prix, des places, une photo et un texte, repris à chaque nouvelle date.',

    colonnes: [
      { titre: 'Modèle', rendu: function (l) {
          var f = V.PAR_FORMULE[l.formule_id], c = V.PAR_CIRCUIT[l.circuit_id]
          return '<strong>' + JBE.ech(l.nom) + '</strong><br><span class="g-fade">' +
            JBE.ech([f && f.libelle, c && c.nom].filter(Boolean).join(' · ')) + '</span>'
        } },
      { titre: 'Prix', rendu: function (l) { return l.prix == null ? '<span class="g-fade">celui de la formule</span>' : JBE.ech(l.prix + ' €') } },
      { titre: 'Places', rendu: function (l) { return l.nb_places == null ? '<span class="g-fade">celles de la formule</span>' : JBE.ech(l.nb_places) } },
      { titre: 'Proposé', rendu: function (l) { return l.actif ? '<span class="g-oui">oui</span>' : '<span class="g-non">non</span>' } },
    ],

    champs: [
      { cle: 'nom', titre: 'Nom du modèle', obligatoire: true, propre: true,
        aide: 'Ce que vous lirez en créant une date. Par exemple « Brignoles, enfants, la journée ».' },
      { cle: 'formule_id', titre: 'Formule', type: 'choix', options: V.FORMULES, obligatoire: true },
      { cle: 'circuit_id', titre: 'Circuit', type: 'choix', options: V.CIRCUITS },
      { cle: 'prix', titre: 'Prix par personne (€)', type: 'number', pas: '5',
        aide: 'Vide : le prix de la formule.' },
      { cle: 'nb_places', titre: 'Places', type: 'number', aide: 'Vide : les places de la formule.' },
      { cle: 'status', titre: 'Statut des dates créées', type: 'choix', options: V.STATUTS_DATE, defaut: 'Open' },
      { cle: 'visible_site', titre: 'Afficher les dates créées sur le site', type: 'bascule', defaut: true, oui: 'en ligne' },
      { cle: 'photo', titre: 'Photo', type: 'image', aide: 'Reprise sur la carte de chaque date créée.' },
      { cle: 'resume', titre: 'Résumé', propre: true, aide: 'Une phrase sous le titre de la date.' },
      { cle: 'description', titre: 'Texte', type: 'texte-long', lignes: 5, propre: true },
      { cle: 'actif', titre: 'Proposé quand je crée une date', type: 'bascule', defaut: true, oui: 'proposé' },
      { cle: 'ordre', titre: 'Ordre', type: 'number', defaut: 100, aide: 'Les plus petits nombres passent en premier.' },
    ],

    completer: function (corps) {
      corps.formule_id = corps.formule_id ? Number(corps.formule_id) : null
      corps.circuit_id = corps.circuit_id ? Number(corps.circuit_id) : null
      return corps
    },
  })
})()
