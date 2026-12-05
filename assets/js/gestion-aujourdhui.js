// gestion-aujourdhui.js : l'écran d'ouverture du tableau de bord.
//
// Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md. Ce qui
// demande JB maintenant, en cartes ; chaque carte mène à l'action d'un clic.
// Rien à faire : l'écran le dit. Les chiffres sont relus à chaque ouverture.

;(function () {
  var V = JBE_VOCABULAIRE
  var JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  function jour(iso) { var d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] }
  function auj() { return new Date().toISOString().slice(0, 10) }
  function ilYa(jours) { return new Date(Date.now() - jours * 864e5).toISOString() }
  function e(v) { return JBE.ech(v) }

  function carte(titre, nombre, lignes, aller, bouton) {
    return '<div class="g-carte' + (nombre ? ' g-carte-active' : '') + '">' +
      '<div class="g-carte-tete"><span class="g-carte-nombre">' + nombre + '</span><span class="g-carte-titre">' + e(titre) + '</span></div>' +
      (lignes.length ? '<ul class="g-carte-liste">' + lignes.map(function (l) { return '<li>' + l + '</li>' }).join('') + '</ul>' : '') +
      (aller ? '<button class="g-btn' + (nombre ? ' g-btn-or' : '') + ' g-carte-aller" data-aller="' + e(aller) + '">' + e(bouton) + '</button>' : '') +
      '</div>'
  }

  function rendre(zone) {
    var lire = function (chemin) { return JBE.requete(chemin).catch(function () { return [] }) }
    return Promise.all([
      lire('messages?statut=eq.nouveau&select=prenom,nom,sujet,created_at&order=created_at.desc&limit=5'),
      lire('inscriptions?statut=in.(payee,confirmee)&created_at=gte.' + ilYa(7) + '&select=prenom,nom,montant,created_at,events(date_event,type)&order=created_at.desc&limit=5'),
      lire('events?formule_id=not.is.null&date_event=gte.' + auj() + '&select=id,date_event,type,nb_places,nb_inscrits,circuit_id,visible_site&order=date_event.asc&limit=4'),
      lire('taches_jb?statut=in.(a_faire,reportee,acceptee,bloquee)&select=titre,statut,duree&order=cree_le.asc'),
      lire('bons_cadeaux?statut=eq.paye&select=code,beneficiaire,montant,valable_jusqu&order=valable_jusqu.asc&limit=5'),
      V.pret,
    ]).then(function (r) {
      var msgs = r[0], resas = r[1], dates = r[2], taches = r[3], bons = r[4]
      var h = new Date().getHours()
      var salut = h < 18 ? 'Bonjour' : 'Bonsoir'
      var rien = !msgs.length && !resas.length && !taches.length
      zone.innerHTML =
        '<div class="g-tete"><div><h2>' + salut + '</h2><p class="g-compte">' +
          (rien ? 'Rien ne vous attend aujourd\'hui.' : 'Voici ce qui vous attend.') + '</p></div></div>' +
        '<div class="g-cartes">' +
          carte('message' + (msgs.length > 1 ? 's' : '') + ' sans réponse', msgs.length,
            msgs.map(function (m) { return '<strong>' + e(m.prenom + ' ' + m.nom) + '</strong> <span class="g-fade">' + e(jour(m.created_at)) + '</span>' }),
            'messages', msgs.length ? 'Lire et répondre' : 'Tous les messages') +
          carte('réservation' + (resas.length > 1 ? 's' : '') + ' cette semaine', resas.length,
            resas.map(function (x) { return '<strong>' + e(x.prenom + ' ' + x.nom) + '</strong> <span class="g-fade">' + e(x.events ? jour(x.events.date_event) : '') + '</span>' }),
            'reservations', 'Voir les réservations') +
          carte('prochaine' + (dates.length > 1 ? 's' : '') + ' date' + (dates.length > 1 ? 's' : ''), dates.length,
            dates.map(function (d) {
              var c = V.PAR_CIRCUIT[d.circuit_id]
              var plein = d.nb_places ? (d.nb_inscrits || 0) + ' inscrit' + ((d.nb_inscrits || 0) > 1 ? 's' : '') + ' sur ' + d.nb_places : (d.nb_inscrits || 0) + ' inscrit(s)'
              return '<strong>' + e(jour(d.date_event)) + '</strong>' + (c ? ', ' + e(c.nom.replace(/^Circuit (de |du |d')?/, '')) : '') +
                ' : ' + e(plein) + (d.visible_site ? '' : ' <span class="g-fade">(masquée)</span>')
            }),
            'dates-karting', dates.length ? 'Ouvrir l\'agenda' : 'Créer une date') +
          (taches.length ? carte('tâche' + (taches.length > 1 ? 's' : '') + ' de Yoan', taches.length,
            taches.map(function (t) { return e(t.titre) + (t.duree ? ' <span class="g-fade">' + e(t.duree) + '</span>' : '') }),
            null, '') +
            '<p class="g-fade" style="margin:-6px 0 0;grid-column:1/-1;font-size:13px">Les tâches se font avec votre assistant ChatGPT : écrivez-lui « mes tâches ».</p>' : '') +
          (bons.length ? carte('bon' + (bons.length > 1 ? 's' : '') + ' cadeau' + (bons.length > 1 ? 'x' : '') + ' à utiliser', bons.length,
            bons.map(function (b) { return '<strong>' + e(b.beneficiaire || b.code) + '</strong>' + (b.valable_jusqu ? ' <span class="g-fade">jusqu\'au ' + e(jour(b.valable_jusqu)) + '</span>' : '') }),
            'bons', 'Voir les bons') : '') +
        '</div>'
    })
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-aller]')
    if (a) JBE.ouvrir(a.dataset.aller)
  })

  JBE.onglet({ cle: 'aujourdhui', titre: 'Aujourd\'hui', espace: 'aujourdhui', rendre: rendre })
})()
