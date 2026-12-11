// dates.js : les prochaines dates, lues dans la table events.
//
// ── Le principe ─────────────────────────────────────────────────────────────
// JB saisit ses journées dans le dashboard (gestion-evenements.js). Les pages
// les affichent d'elles-mêmes : aucune date n'est écrite dans le HTML, donc
// aucune ne devient fausse le lendemain.
//
// ── Comment une page s'en sert ──────────────────────────────────────────────
//     <section data-dates-bloc>
//       ... titre de la section ...
//       <div class="dates-liste" data-dates="karting" data-dates-max="6"></div>
//     </section>
//
//   data-dates      un mot cherché dans le type de l'événement (« karting »
//                   prend « Karting Enfant » comme « Karting adulte »).
//                   Vide : toutes les activités.
//   data-dates-max  nombre de dates au plus. 6 par défaut.
//
// Sans date à venir, la liste garde ce que le HTML y a mis : des cartes
// d'exemple « Événement à venir », demande de Yoan du 6 novembre 2026, le
// site n'étant pas encore ouvert au public. Une liste vide dans le HTML et
// sans date en base masque son bloc (data-dates-bloc) et les éléments
// marqués data-si-dates, comme un bouton « Voir les dates ».
(function () {
  var SB = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
  var KEY = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'
  var H = { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

  function ech(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  }

  // Le lien de réservation suit le type : le formulaire de contact arrive
  // avec le bon sujet déjà choisi (contact-form.js, paramètre ?sujet=).
  function sujet(type) {
    var t = (type || '').toLowerCase()
    if (t.indexOf('enfant') !== -1) return 'karting'
    if (t.indexOf('karting') !== -1) return 'karting-adulte'
    return 'autre'
  }

  // La photo par défaut, quand ni la date ni son circuit n'en ont.
  var PHOTO_DEFAUT = '/assets/images/karting-adulte-depart.jpg'

  // Le public visé, lu dans le type : sert aux filtres Enfant / Adulte.
  function genre(type) {
    var t = (type || '').toLowerCase()
    if (t.indexOf('enfant') !== -1) return 'enfant'
    if (t.indexOf('adulte') !== -1) return 'adulte'
    return ''
  }

  // Une date (refonte de l'Académie, 9 décembre 2026) : la photo en haut, la
  // case du jour posée dessus, puis la formule, les places, le prix et le
  // bouton. La photo est celle de la date si JB en a mis une, sinon celle de
  // son circuit (photo libre de droits, crédit affiché), sinon celle du site.
  function carte(e, circuits) {
    var d = new Date(e.date_event + 'T12:00:00')
    var c = circuits[e.circuit_id] || {}
    var lieu = c.nom || ''
    var places = (e.nb_places > 0) ? Math.max(0, e.nb_places - (e.nb_inscrits || 0)) : null
    var complet = places === 0
    var contact = (window.ROUTES && window.ROUTES.contact) || '/admin/legal/contact.html'
    var jauge = (e.nb_places > 0) ? Math.round(100 * Math.min(e.nb_places, e.nb_inscrits || 0) / e.nb_places) : null
    var photo = e.photo || c.photo || PHOTO_DEFAUT
    var credit = (!e.photo && c.photo && c.photo_credit) ? c.photo_credit : ''
    var peu = places !== null && places > 0 && places <= 2
    return '<article class="date-carte' + (complet ? ' date-carte--complet' : '') + '" data-genre="' + genre(e.type) + '">' +
      '<div class="date-visuel">' +
        '<img class="date-photo" src="' + ech(photo) + '" alt="' + ech(lieu || e.type) + '" loading="lazy">' +
        (credit ? '<span class="date-credit" title="' + ech(credit) + '">' + ech(credit) + '</span>' : '') +
        '<div class="date-jour">' +
          '<span class="date-semaine">' + JOURS[d.getDay()] + '</span>' +
          '<span class="date-num">' + d.getDate() + '</span>' +
          '<span class="date-mois">' + MOIS[d.getMonth()] + ' ' + d.getFullYear() + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="date-info">' +
        '<span class="date-type">' + ech(e.type) + '</span>' +
        (e._cachee ? '<span class="date-cachee">Visible par vous seul</span>' : '') +
        (lieu ? '<span class="date-lieu">' + ech(lieu) + '</span>' : '') +
      '</div>' +
      '<div class="date-pied">' +
        (places !== null
          ? '<span class="date-places' + (peu ? ' date-places--peu' : '') + '"><span class="date-jauge"><span style="width:' + jauge + '%"></span></span>' +
            '<span class="date-reste">' + (complet ? 'Complet' : places + (places > 1 ? ' places restantes' : ' place restante')) + '</span></span>'
          : '') +
        '<div class="date-action">' +
          (e.prix ? '<span class="date-prix">' + Math.round(e.prix) + ' €</span>' : '') +
          // data-reserver : boutique.js ouvre la fenêtre de paiement quand la
          // boutique est ouverte ; sinon le lien mène au formulaire de contact.
          (complet ? '' : '<a class="date-cta" href="' + contact + '?sujet=' + sujet(e.type) + '"' +
            ' data-reserver="' + ech(e.id) + '" data-libelle="' + ech(e.type) + '" data-prix="' + Math.round(e.prix || 0) + '"' +
            ' data-quand="' + ech(JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear()) + '"' +
            ' data-lieu="' + ech(lieu) + '">Réserver</a>') +
        '</div>' +
      '</div>' +
    '</article>'
  }

  // Les filtres Toutes / Enfant / Adulte : un bloc qui porte
  // [data-dates-filtres] les reçoit, seulement si ses dates mêlent les deux.
  function poserFiltres(bloc, liste) {
    var zone = bloc && bloc.querySelector('[data-dates-filtres]')
    if (!zone) return
    var cartes = liste.querySelectorAll('.date-carte')
    var vus = {}
    for (var i = 0; i < cartes.length; i++) vus[cartes[i].getAttribute('data-genre') || ''] = 1
    if (!(vus.enfant && vus.adulte)) { zone.hidden = true; return }
    var choix = [['', 'Toutes'], ['enfant', 'Enfant'], ['adulte', 'Adulte']]
    zone.innerHTML = choix.map(function (c, k) {
      return '<button type="button" class="dates-filtre' + (k ? '' : ' actif') + '" data-g="' + c[0] + '" aria-pressed="' + (k ? 'false' : 'true') + '">' + c[1] + '</button>'
    }).join('')
    zone.hidden = false
    zone.addEventListener('click', function (ev) {
      var b = ev.target.closest('.dates-filtre')
      if (!b) return
      var g = b.getAttribute('data-g')
      var bs = zone.querySelectorAll('.dates-filtre')
      for (var j = 0; j < bs.length; j++) { var a = bs[j] === b; bs[j].classList.toggle('actif', a); bs[j].setAttribute('aria-pressed', a ? 'true' : 'false') }
      for (var k = 0; k < cartes.length; k++) cartes[k].hidden = !!g && cartes[k].getAttribute('data-genre') !== g
    })
  }

  var listes = document.querySelectorAll('[data-dates]')
  if (!listes.length) return
  var auj = new Date()
  var iso = auj.getFullYear() + '-' + ('0' + (auj.getMonth() + 1)).slice(-2) + '-' + ('0' + auj.getDate()).slice(-2)

  // Le site d'essai (branche « essai » de Netlify) montre les dates d'essai,
  // que le public ne peut pas lire : il les demande à la fonction dates-essai
  // (fiche 2026-12-03-reservation-essai-et-reel).
  var essai = /--jbemeric-site\.netlify\.app$/.test(location.hostname)
  // JB connecté voit aussi ses dates retirées du site, marquées « visible par
  // vous seul » : il peut y essayer un vrai paiement (11 décembre 2026). La base
  // ne les donne qu'à un compte administrateur.
  var admin = (function () {
    try {
      var s = JSON.parse(localStorage.getItem('sb-fyaybxamuabawerqzuud-auth-token') || 'null')
      var r = s && s.user && s.user.app_metadata && s.user.app_metadata.role
      return s && s.access_token && s.expires_at * 1000 > Date.now() && (r === 'admin' || r === 'moderateur') ? s.access_token : null
    } catch (e) { return null }
  })()
  var cachees = (admin && !essai)
    ? fetch(SB + 'events?visible_site=eq.false&essai=eq.false&date_event=gte.' + iso +
        '&order=date_event.asc&limit=20&select=id,date_event,type,status,prix,nb_places,nb_inscrits,circuit_id,photo',
        { headers: { apikey: H.headers.apikey, Authorization: 'Bearer ' + admin } })
        .then(function (r) { return r.ok ? r.json() : [] }).catch(function () { return [] })
    : Promise.resolve([])
  Promise.all([
    fetch(essai ? '/.netlify/functions/dates-essai'
                : SB + 'events?visible_site=eq.true&date_event=gte.' + iso +
          '&order=date_event.asc&limit=60&select=id,date_event,type,status,prix,nb_places,nb_inscrits,circuit_id,photo', essai ? {} : H)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() }),
    // Les circuits à part : une jointure renvoyait une erreur 400 (index-sb.js).
    fetch(SB + 'circuits?select=id,nom,photo,photo_credit,region', H)
      .then(function (r) { return r.ok ? r.json() : [] })
      .catch(function () { return [] }),
    cachees
  ]).then(function (res) {
    var events = (res[0] || []).filter(function (e) {
      return !/annul|cancel|clos/i.test(e.status || '')
    })
    ;(res[2] || []).forEach(function (e) { if (e.status === 'Open') { e._cachee = true; events.push(e) } })
    events.sort(function (a, b) { return a.date_event < b.date_event ? -1 : a.date_event > b.date_event ? 1 : 0 })
    var circuits = {}
    ;(res[1] || []).forEach(function (c) { circuits[c.id] = c })
    // Les dates pour Google (donnees-structurees.js, passe SEO du 11 décembre
    // 2026) : seulement celles que la page affiche (référencement point 12).
    // Une date cachée aux visiteurs n'est pas annoncée.
    var affichees = []
    var total = 0
    for (var i = 0; i < listes.length; i++) {
      var el = listes[i]
      var mot = (el.getAttribute('data-dates') || '').toLowerCase()
      var max = parseInt(el.getAttribute('data-dates-max'), 10) || 6
      var pour = events.filter(function (e) { return !mot || (e.type || '').toLowerCase().indexOf(mot) !== -1 }).slice(0, max)
      if (!pour.length) {
        if (!el.children.length) {
          var vide = el.closest('[data-dates-bloc]')
          if (vide) vide.hidden = true
        } else total += 0.5
        continue
      }
      pour.forEach(function (e) { if (!e._cachee) affichees.push(e) })
      el.innerHTML = pour.map(function (e) { return carte(e, circuits) }).join('')
      var bloc = el.closest('[data-dates-bloc]')
      if (bloc) bloc.hidden = false
      poserFiltres(bloc, el)
      total += pour.length
      document.dispatchEvent(new CustomEvent('jbe-dates-chargees'))
    }
    if (window.JBE_DONNEES) window.JBE_DONNEES.dates(affichees, circuits)
    if (!total) {
      var liens = document.querySelectorAll('[data-si-dates]')
      for (var j = 0; j < liens.length; j++) liens[j].hidden = true
    }
  }).catch(function () { /* rien à montrer : les blocs restent masqués */ })
})()
