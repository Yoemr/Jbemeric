// gestion-dates-karting.js : les dates karting, dans l'espace Agenda.
//
// Demande de Yoan, 7 novembre 2026 : JB crée, modifie et supprime ses dates.
// Une date karting est une ligne de la table `events` qui pointe une formule.
// Le nom affiché, le prix et les places viennent de la formule quand JB les
// laisse vides. « Afficher sur le site » la fait apparaître dans la section
// Dates de l'accueil et de l'Académie (dates.js).
//
// 5 décembre 2026 (fiche 2026-12-05-tableau-de-bord-application) :
//   - « Nouvelle date » part d'un modèle (gestion-modeles.js) : JB choisit le
//     modèle et un ou plusieurs jours, la date reçoit une copie du modèle ;
//   - « Ouvrir » montre la date entière et ses inscrits, sans changer d'onglet ;
//   - « En faire un modèle » range une date réussie comme modèle.

;(function () {
  var V = JBE_VOCABULAIRE
  var MOIS = ['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc']
  var JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']
  function enClair(iso) {
    if (!iso) return ''
    var d = new Date(iso + 'T12:00:00')
    return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear()
  }
  function enToutesLettres(iso) {
    var d = new Date(iso + 'T12:00:00')
    return JOURS[d.getDay()] + ' ' + enClair(iso)
  }
  var STATUT = {}; V.STATUTS_DATE.forEach(function (s) { STATUT[s.valeur] = s.titre })
  var ETAT_RESA = { payee: 'Payée', confirmee: 'Confirmée', attente_paiement: 'Paiement en cours', annulee: 'Annulée' }

  // ── Ce qu'une date reçoit d'un modèle ───────────────────────────────────
  function dateDepuis(m, jour) {
    var f = V.PAR_FORMULE[m.formule_id] || {}
    return {
      date_event: jour, formule_id: m.formule_id, circuit_id: m.circuit_id,
      type: f.libelle || m.nom,
      prix: m.prix != null ? m.prix : f.prix_conseille,
      nb_places: m.nb_places != null ? m.nb_places : f.places_defaut,
      status: m.status || 'Open', visible_site: m.visible_site !== false,
      photo: m.photo || null, resume: m.resume || null, description: m.description || null,
    }
  }

  // ── Nouvelle date : un modèle, un ou plusieurs jours ────────────────────
  function jourHtml(v) {
    return '<div class="g-jour"><input type="date" class="g-champ" data-jour value="' + JBE.ech(v || '') + '">' +
      '<button type="button" class="g-btn g-btn-mini" data-jour-retirer>Retirer</button></div>'
  }

  function nouvelle(def) {
    JBE.requete('modeles_dates?select=*&actif=eq.true&order=ordre.asc').then(function (modeles) {
      var choix = modeles.map(function (m) { return { valeur: m.id, titre: m.nom } })
      choix.push({ valeur: '', titre: 'Sans modèle (tout remplir moi-même)' })
      JBE.formulaire({
        titre: 'Nouvelle date',
        sous: 'Choisissez un modèle, puis le ou les jours. Tout le reste (circuit, prix, places, photo, texte) vient du modèle ; ' +
          'chaque date reste modifiable ensuite.',
        apres: '<div class="g-groupe"><label class="g-label">Jour(s)</label>' +
          '<div id="g-jours">' + jourHtml('') + '</div>' +
          '<button type="button" class="g-btn g-btn-mini" data-jour-ajouter style="margin-top:8px">+ Un autre jour</button></div>',
        champs: [{ cle: 'modele', titre: 'Modèle', type: 'choix', options: choix, defaut: choix[0].valeur }],
        valider: 'Créer',
        surValider: function (v) {
          if (!v.modele) { JBE.fermer(); return JBE.editer(def, null) }
          var m = modeles.filter(function (x) { return String(x.id) === String(v.modele) })[0]
          var jours = [].map.call(document.querySelectorAll('#g-modale [data-jour]'), function (i) { return i.value }).filter(Boolean)
          jours = jours.filter(function (j, i) { return jours.indexOf(j) === i }).sort()
          if (!jours.length) return JBE.dire('Choisissez au moins un jour.', 'err')
          JBE.requete('events', { methode: 'POST', corps: jours.map(function (j) { return dateDepuis(m, j) }) })
            .then(function () {
              JBE.fermer()
              JBE.dire(jours.length > 1 ? jours.length + ' dates créées.' : 'Date créée : ' + enToutesLettres(jours[0]) + '.', 'ok')
              JBE.rafraichir()
            })
            .catch(function (e) { JBE.dire('Refusé par la base : ' + e.message, 'err') })
        },
      })
    }).catch(function (e) { JBE.dire(e.message, 'err') })
  }

  document.addEventListener('click', function (e) {
    var t = e.target
    if (t.closest && t.closest('[data-jour-ajouter]')) {
      var boite = document.getElementById('g-jours')
      var derniers = boite.querySelectorAll('[data-jour]')
      var dernier = derniers.length ? derniers[derniers.length - 1].value : ''
      // Le jour proposé : une semaine après le dernier, le rythme le plus courant.
      var propose = ''
      if (dernier) { var d = new Date(dernier + 'T12:00:00'); d.setDate(d.getDate() + 7); propose = d.toISOString().slice(0, 10) }
      boite.insertAdjacentHTML('beforeend', jourHtml(propose))
    }
    var r = t.closest && t.closest('[data-jour-retirer]')
    if (r && document.querySelectorAll('#g-jours .g-jour').length > 1) r.closest('.g-jour').remove()
  })

  // ── La fiche d'une date, avec ses inscrits ──────────────────────────────
  function ouvrirFiche(def, id, l) {
    JBE.requete('inscriptions?event_id=eq.' + encodeURIComponent(id) +
        '&select=id,prenom,nom,age,email,telephone,statut,montant,paye_le,bon_code&order=created_at.asc')
      .then(function (ins) {
        var c = V.PAR_CIRCUIT[l.circuit_id]
        var venus = ins.filter(function (i) { return i.statut === 'payee' || i.statut === 'confirmee' })
        var infos = '<div class="g-fiche-infos">' +
          '<div><span class="g-fade">Où</span><br>' + JBE.ech(c ? c.nom : 'circuit non précisé') + '</div>' +
          '<div><span class="g-fade">Prix</span><br>' + (l.prix == null ? '·' : JBE.ech(l.prix + ' €')) + '</div>' +
          '<div><span class="g-fade">Inscrits</span><br><strong>' + venus.length + '</strong>' + (l.nb_places ? ' sur ' + JBE.ech(l.nb_places) : '') + '</div>' +
          '<div><span class="g-fade">Statut</span><br>' + JBE.ech(STATUT[l.status] || l.status || '') + (l.visible_site ? '' : ' · masquée') + '</div>' +
          '</div>'
        var liste = ins.length
          ? '<table class="g-table g-fiche-table"><thead><tr><th>Enfant</th><th>Contact</th><th>État</th></tr></thead><tbody>' +
            ins.map(function (i) {
              return '<tr><td><strong>' + JBE.ech(i.prenom + ' ' + i.nom) + '</strong>' + (i.age ? '<br><span class="g-fade">' + JBE.ech(i.age) + ' ans</span>' : '') + '</td>' +
                '<td><a class="g-lien" href="mailto:' + JBE.ech(i.email) + '">' + JBE.ech(i.email) + '</a>' +
                (i.telephone ? '<br><a class="g-lien" href="tel:' + JBE.ech(i.telephone) + '">' + JBE.ech(i.telephone) + '</a>' : '') + '</td>' +
                '<td>' + JBE.ech(ETAT_RESA[i.statut] || i.statut || '') + (i.montant ? '<br><span class="g-fade">' + JBE.ech(i.montant + ' €') + (i.bon_code ? ', bon cadeau' : '') + '</span>' : '') + '</td></tr>'
            }).join('') + '</tbody></table>'
          : '<div class="g-vide">Personne d\'inscrit pour l\'instant.</div>'
        JBE.formulaire({
          titre: enToutesLettres(l.date_event) + ', ' + (l.type || 'journée'),
          sous: infos + liste,
          champs: [],
          valider: 'Modifier cette date',
          surValider: function () { JBE.fermer(); JBE.editer(def, l) },
        })
      })
      .catch(function (e) { JBE.dire(e.message, 'err') })
  }

  // ── Une date réussie devient un modèle ──────────────────────────────────
  function enModele(def, id, l) {
    var c = V.PAR_CIRCUIT[l.circuit_id]
    JBE.formulaire({
      titre: 'En faire un modèle',
      sous: 'Le modèle reprendra la formule, le circuit, le prix, les places, la photo et le texte de cette date.',
      champs: [{ cle: 'nom', titre: 'Nom du modèle', obligatoire: true, defaut: [c && c.nom.replace(/^Circuit (de |du |d')?/, ''), l.type].filter(Boolean).join(', ') }],
      valider: 'Créer le modèle',
      surValider: function (v) {
        JBE.requete('modeles_dates', { methode: 'POST', corps: {
          nom: v.nom, formule_id: l.formule_id, circuit_id: l.circuit_id, prix: l.prix, nb_places: l.nb_places,
          status: 'Open', visible_site: true, photo: l.photo || null, resume: l.resume || null, description: l.description || null,
        } }).then(function () { JBE.fermer(); JBE.dire('Modèle créé. Il est proposé dans « Nouvelle date ».', 'ok') })
          .catch(function (e) { JBE.dire('Refusé par la base : ' + e.message, 'err') })
      },
    })
  }

  JBE.onglet({
    cle:   'dates-karting',
    titre: 'Liste',
    espace: 'agenda',
    table: 'events',
    voir:  '/academie.html#dates',
    tri:   'date_event.desc',
    restreindre: 'formule_id=not.is.null',
    boutonNouveau: false,
    boutonsTete: [{ cle: 'nouvelle', titre: '+ Nouvelle date', classe: 'g-btn-or', faire: nouvelle }],

    nommer: function (l) { return enClair(l.date_event) + ', ' + (l.type || 'journée') },
    vide: 'Aucune date karting. « Nouvelle date » crée la première, à partir d\'un modèle.',

    colonnes: [
      { titre: 'Date', rendu: function (l) { return JBE.ech(enClair(l.date_event)) } },
      { titre: 'Formule', rendu: function (l) {
          var c = V.PAR_CIRCUIT[l.circuit_id]
          return JBE.ech(l.type || '') + (c ? '<br><span class="g-fade">' + JBE.ech(c.nom) + '</span>' : '')
        } },
      {
        titre: 'Places',
        rendu: function (l) {
          if (!l.nb_places) return '<span class="g-fade">non limité</span>'
          return JBE.ech((l.nb_inscrits || 0) + ' / ' + l.nb_places)
        },
      },
      { titre: 'Prix', rendu: function (l) { return l.prix == null ? '' : JBE.ech(l.prix + ' €') } },
      {
        titre: 'Sur le site',
        rendu: function (l) { return l.visible_site ? '<span class="g-oui">oui</span>' : '<span class="g-non">non</span>' },
      },
    ],

    champs: [
      { cle: 'formule_id', titre: 'Formule', type: 'choix', options: V.FORMULES, obligatoire: true },
      { cle: 'date_event', titre: 'Date', type: 'date', obligatoire: true },
      { cle: 'circuit_id', titre: 'Circuit', type: 'choix', options: V.CIRCUITS, defaut: 1 },
      { cle: 'heure_rdv', titre: 'Heure de rendez-vous', type: 'time', defaut: '10:00',
        aide: 'Elle part dans le mail de rappel envoyé aux familles la veille.' },
      { cle: 'prix', titre: 'Prix par personne', type: 'number', pas: '5',
        aide: 'Vide : le prix de la formule.' },
      { cle: 'nb_places', titre: 'Places', type: 'number',
        aide: 'Vide : les places de la formule.' },
      { cle: 'status', titre: 'Statut', type: 'choix', options: V.STATUTS_DATE, defaut: 'Open' },
      { cle: 'visible_site', titre: 'Afficher sur le site', type: 'bascule', defaut: true, oui: 'en ligne' },
      { cle: 'photo', titre: 'Photo', type: 'image',
        aide: 'Facultatif. Elle s\'affiche sur la carte de la date.' },
    ],

    actions: [
      { cle: 'ouvrir', titre: 'Ouvrir', classe: 'g-btn-or', faire: ouvrirFiche },
      { cle: 'modifier', titre: 'Modifier', faire: function (def, id, l) { JBE.editer(def, l) } },
      { cle: 'modele', titre: 'En faire un modèle', faire: enModele },
      // Jamais sur une date où des familles ont réservé : on la masque.
      { cle: 'supprimer', titre: 'Supprimer', classe: 'g-btn-rouge', quand: function (l) { return !(l.nb_inscrits > 0) },
        faire: function (def, id, l) { JBE.supprimer(def, id, def.nommer(l)) } },
    ],

    completer: function (corps) {
      corps.formule_id = corps.formule_id ? Number(corps.formule_id) : null
      corps.circuit_id = corps.circuit_id ? Number(corps.circuit_id) : null
      var f = V.PAR_FORMULE[corps.formule_id]
      if (f) {
        corps.type = f.libelle
        if (corps.prix == null) corps.prix = f.prix_conseille
        if (corps.nb_places == null) corps.nb_places = f.places_defaut
      }
      return corps
    },
  })
})()
