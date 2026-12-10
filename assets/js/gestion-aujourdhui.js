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

  // Une ligne de carte : un bouton qui ouvre la chose elle-même (un message,
  // le jour d'un stage), par les adresses précises du tableau de bord.
  function ligne(contenu, aller, detail) {
    return '<button class="g-carte-ligne" data-aller="' + e(aller) + '"' + (detail ? ' data-detail="' + e(detail) + '"' : '') + '><span>' + contenu + '</span><span class="g-carte-fleche" aria-hidden="true">›</span></button>'
  }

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
      lire('messages?statut=eq.nouveau&select=id,prenom,nom,sujet,created_at&order=created_at.desc&limit=5'),
      lire('inscriptions?statut=in.(payee,confirmee)&created_at=gte.' + ilYa(7) + '&select=prenom,nom,montant,created_at,events(date_event,type)&order=created_at.desc&limit=5'),
      lire('events?formule_id=not.is.null&date_event=gte.' + auj() + '&select=id,date_event,type,nb_places,nb_inscrits,circuit_id,visible_site&order=date_event.asc&limit=4'),
      lire('taches_jb?statut=in.(a_faire,reportee,acceptee,bloquee)&select=titre,statut,duree&order=cree_le.asc'),
      lire('bons_cadeaux?statut=eq.paye&select=code,beneficiaire,montant,valable_jusqu&order=valable_jusqu.asc&limit=5'),
      V.pret,
      // Les stages passés pas encore clôturés (avoirs) : JB le fait lui-même
      // (Yoan, 11 décembre 2026). Liste exacte côté serveur (barème, inscrits) ;
      // ici, les stages passés des 60 derniers jours qui ont des inscrits.
      lire('events?formule_id=not.is.null&cloture_le=is.null&nb_inscrits=gt.0&date_event=lt.' + auj() + '&date_event=gte.' + new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10) + '&select=date_event,type,nb_inscrits,prix,formule_id&order=date_event.asc'),
      lire('tarifs_formules?bareme_valide=not.is.null&select=formule_id,bareme_valide'),
    ]).then(function (r) {
      var msgs = r[0], resas = r[1], dates = r[2], taches = r[3], bons = r[4]
      var tarifs = r[7] || []
      var clotures = (r[6] || []).filter(function (x) {
        var t = tarifs.filter(function (y) { return y.formule_id === x.formule_id })[0]
        return t && Number(x.prix) === Number(t.bareme_valide['1'])
      })
      var h = new Date().getHours()
      var salut = h < 18 ? 'Bonjour' : 'Bonsoir'
      var rien = !msgs.length && !resas.length && !taches.length && !clotures.length
      zone.innerHTML =
        '<div class="g-tete"><div><h2>' + salut + '</h2><p class="g-compte">' +
          (rien ? 'Rien ne vous attend aujourd\'hui.' : 'Voici ce qui vous attend.') + '</p></div></div>' +
        '<div class="g-cartes">' +
          (clotures.length ? carte('stage' + (clotures.length > 1 ? 's' : '') + ' à clôturer', clotures.length,
            clotures.map(function (x) { return ligne('<strong>' + e(jour(x.date_event)) + '</strong> <span class="g-fade">' + e(x.nb_inscrits) + ' enfant' + (x.nb_inscrits > 1 ? 's' : '') + ', avoirs à faire</span>', 'calendrier', String(x.date_event).slice(0, 10)) }),
            null, '') : '') +
          carte('message' + (msgs.length > 1 ? 's' : '') + ' sans réponse', msgs.length,
            msgs.map(function (m) { return ligne('<strong>' + e(m.prenom + ' ' + m.nom) + '</strong> <span class="g-fade">' + e(jour(m.created_at)) + '</span>', 'messages', m.id) }),
            'messages', msgs.length ? 'Lire et répondre' : 'Tous les messages') +
          carte('réservation' + (resas.length > 1 ? 's' : '') + ' cette semaine', resas.length,
            resas.map(function (x) { return ligne('<strong>' + e(x.prenom + ' ' + x.nom) + '</strong> <span class="g-fade">' + e(x.events ? jour(x.events.date_event) : '') + '</span>', x.events ? 'calendrier' : 'reservations', x.events ? String(x.events.date_event).slice(0, 10) : null) }),
            'reservations', 'Voir les réservations') +
          carte('prochaine' + (dates.length > 1 ? 's' : '') + ' date' + (dates.length > 1 ? 's' : ''), dates.length,
            dates.map(function (d) {
              var c = V.PAR_CIRCUIT[d.circuit_id]
              var plein = d.nb_places ? (d.nb_inscrits || 0) + ' inscrit' + ((d.nb_inscrits || 0) > 1 ? 's' : '') + ' sur ' + d.nb_places : (d.nb_inscrits || 0) + ' inscrit(s)'
              return ligne('<strong>' + e(jour(d.date_event)) + '</strong>' + (c ? ', ' + e(c.nom.replace(/^Circuit (de |du |d')?/, '')) : '') +
                ' : ' + e(plein) + (d.visible_site ? '' : ' <span class="g-fade">(retiré du site)</span>'), 'calendrier', String(d.date_event).slice(0, 10))
            }),
            'calendrier', dates.length ? 'Ouvrir l\'agenda' : 'Créer une date') +
          (taches.length ? carte('tâche' + (taches.length > 1 ? 's' : '') + ' de Yoan', taches.length,
            taches.map(function (t) { return e(t.titre) + (t.duree ? ' <span class="g-fade">' + e(t.duree) + '</span>' : '') }),
            null, '') +
            '<p class="g-fade" style="margin:-6px 0 0;grid-column:1/-1;font-size:16px">Les tâches se font avec votre assistant ChatGPT : écrivez-lui « mes tâches ».</p>' : '') +
          (bons.length ? carte('bon' + (bons.length > 1 ? 's' : '') + ' cadeau' + (bons.length > 1 ? 'x' : '') + ' à utiliser', bons.length,
            bons.map(function (b) { return ligne('<strong>' + e(b.beneficiaire || b.code) + '</strong>' + (b.valable_jusqu ? ' <span class="g-fade">jusqu\'au ' + e(jour(b.valable_jusqu)) + '</span>' : ''), 'bons') }),
            'bons', 'Voir les bons') : '') +
        '</div>'
    })
  }

  JBE.onglet({ cle: 'aujourdhui', titre: 'Aujourd\'hui', espace: 'aujourdhui', rendre: rendre })
})()
