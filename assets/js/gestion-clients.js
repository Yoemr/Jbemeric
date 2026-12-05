// gestion-clients.js : les clients, chacun avec toute son histoire.
//
// Fiche docs/chantiers/2026-12-05-tableau-de-bord-application.md. Les
// messages, les réservations et les bons cadeaux sont rangés dans trois
// tables ; JB pense « Madame Rivera ». Cet écran les regroupe par adresse
// mail : on cherche un nom, on voit tout ce qui le concerne. Les listes
// détaillées (Messages, Réservations, Bons cadeaux) restent dans le même
// espace pour agir (répondre, confirmer).

;(function () {
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  function jour(iso) { if (!iso) return ''; var d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear() }
  function e(v) { return JBE.ech(v) }
  var MSG = { nouveau: 'sans réponse', lu: 'lu', repondu: 'répondu', archive: 'archivé' }
  var RESA = { payee: 'payée', confirmee: 'confirmée', attente_paiement: 'paiement en cours', annulee: 'annulée' }
  var BON = { paye: 'à utiliser', utilise: 'utilisé', attente_paiement: 'paiement en cours', annule: 'annulé' }

  var clients = [], cherche = ''

  function regrouper(msgs, resas, bons) {
    var par = {}
    function client(email, nom, tel, quand) {
      var k = String(email || '').trim().toLowerCase()
      if (!k) return null
      var c = par[k] || (par[k] = { email: k, noms: [], tel: '', dernier: '', histoire: [] })
      if (nom && c.noms.indexOf(nom) === -1) c.noms.push(nom)
      if (tel && !c.tel) c.tel = tel
      if (quand && quand > c.dernier) c.dernier = quand
      return c
    }
    msgs.forEach(function (m) {
      var c = client(m.email, m.prenom + ' ' + m.nom, m.telephone, m.created_at)
      if (c) c.histoire.push({ quand: m.created_at, quoi: 'Message', etat: MSG[m.statut] || m.statut, texte: m.message, aller: 'messages', alerte: m.statut === 'nouveau' })
    })
    resas.forEach(function (r) {
      var c = client(r.email, r.prenom + ' ' + r.nom, r.telephone, r.created_at)
      if (c) c.histoire.push({ quand: r.created_at, quoi: 'Réservation' + (r.events ? ' du ' + jour(r.events.date_event) : ''), etat: RESA[r.statut] || r.statut,
        texte: (r.events ? r.events.type + ', ' : '') + (r.prenom + ' ' + r.nom) + (r.montant ? ', ' + r.montant + ' €' : ''), aller: 'reservations' })
    })
    bons.forEach(function (b) {
      var c = client(b.acheteur_email, b.acheteur_nom, null, b.cree_le)
      if (c) c.histoire.push({ quand: b.cree_le, quoi: 'Bon cadeau ' + (b.code || ''), etat: BON[b.statut] || b.statut,
        texte: (b.libelle || '') + (b.beneficiaire ? ' pour ' + b.beneficiaire : '') + (b.montant ? ', ' + b.montant + ' €' : ''), aller: 'bons' })
    })
    return Object.keys(par).map(function (k) {
      var c = par[k]
      c.histoire.sort(function (a, b) { return a.quand < b.quand ? 1 : -1 })
      return c
    }).sort(function (a, b) { return a.dernier < b.dernier ? 1 : -1 })
  }

  function dessinerListe(zone) {
    var q = cherche.trim().toLowerCase()
    var vus = clients.filter(function (c) { return !q || (c.noms.join(' ') + ' ' + c.email + ' ' + c.tel).toLowerCase().indexOf(q) !== -1 })
    zone.querySelector('#g-clients-liste').innerHTML = vus.length
      ? vus.map(function (c) {
          var alerte = c.histoire.some(function (h) { return h.alerte })
          return '<button class="g-client" data-client="' + e(c.email) + '">' +
            '<span class="g-client-nom">' + e(c.noms[0] || c.email) + (alerte ? ' <span class="g-pastille">à répondre</span>' : '') + '</span>' +
            '<span class="g-client-detail">' + e(c.email) + (c.tel ? ' · ' + e(c.tel) : '') + '</span>' +
            '<span class="g-client-detail">' + c.histoire.length + ' échange' + (c.histoire.length > 1 ? 's' : '') + ', le dernier le ' + e(jour(c.dernier)) + '</span>' +
            '</button>'
        }).join('')
      : '<div class="g-vide">' + (clients.length ? 'Personne ne correspond à « ' + e(cherche) + ' ».' : 'Aucun client pour l\'instant.') + '</div>'
  }

  function rendre(zone) {
    var lire = function (chemin) { return JBE.requete(chemin).catch(function () { return [] }) }
    return Promise.all([
      lire('messages?select=prenom,nom,email,telephone,message,statut,created_at&order=created_at.desc'),
      lire('inscriptions?select=prenom,nom,email,telephone,statut,montant,created_at,events(date_event,type)&order=created_at.desc'),
      lire('bons_cadeaux?select=code,libelle,montant,acheteur_nom,acheteur_email,beneficiaire,statut,cree_le&order=cree_le.desc'),
    ]).then(function (r) {
      clients = regrouper(r[0], r[1], r[2])
      zone.innerHTML = '<div class="g-tete"><div><h2>Clients</h2><p class="g-compte">' + clients.length + ' personne' + (clients.length > 1 ? 's' : '') +
        ', tout ce qu\'elles vous ont écrit, réservé ou offert</p></div></div>' +
        '<div class="g-barre"><div class="g-cherche"><span class="g-cherche-loupe" aria-hidden="true">⌕</span>' +
        '<input type="text" id="g-clients-cherche" placeholder="Un nom, une adresse, un téléphone…" value="' + e(cherche) + '"></div></div>' +
        '<div class="g-clients" id="g-clients-liste"></div>'
      dessinerListe(zone)
    })
  }

  function fiche(email) {
    var c = clients.filter(function (x) { return x.email === email })[0]
    if (!c) return
    JBE.formulaire({
      titre: c.noms[0] || c.email,
      sous: '<div class="g-fiche-infos"><div><span class="g-fade">Adresse</span><br><a class="g-lien" href="mailto:' + e(c.email) + '">' + e(c.email) + '</a></div>' +
        (c.tel ? '<div><span class="g-fade">Téléphone</span><br><a class="g-lien" href="tel:' + e(c.tel) + '">' + e(c.tel) + '</a></div>' : '') +
        (c.noms.length > 1 ? '<div><span class="g-fade">Noms</span><br>' + e(c.noms.join(', ')) + '</div>' : '') + '</div>' +
        '<div class="g-histoire">' + c.histoire.map(function (h) {
          return '<div class="g-histoire-ligne"><div class="g-histoire-quand">' + e(jour(h.quand)) + '</div><div>' +
            '<strong>' + e(h.quoi) + '</strong> <span class="g-fade">' + e(h.etat || '') + '</span>' +
            (h.texte ? '<div class="g-histoire-texte">' + e(h.texte) + '</div>' : '') + '</div></div>'
        }).join('') + '</div>',
      champs: [],
      valider: c.histoire.some(function (h) { return h.alerte }) ? 'Répondre à son message' : 'Fermer',
      surValider: function () {
        JBE.fermer()
        if (c.histoire.some(function (h) { return h.alerte })) JBE.ouvrir('messages')
      },
    })
  }

  document.addEventListener('input', function (ev) {
    if (ev.target.id !== 'g-clients-cherche') return
    cherche = ev.target.value
    dessinerListe(document.getElementById('g-contenu'))
  })
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-client]')
    if (b) fiche(b.dataset.client)
  })

  JBE.onglet({ cle: 'clients', titre: 'Tous les clients', espace: 'clients', rendre: rendre })
})()
