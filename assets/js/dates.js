// dates.js : les prochaines dates, lues dans la table events.
//
// ── Le principe ─────────────────────────────────────────────────────────────
// JB saisit ses journées dans le dashboard (gestion-evenements.js). Les pages
// les affichent d'elles-mêmes, à chaque visite. Depuis le 11 décembre 2026, la
// construction Netlify écrit aussi les dates du jour de la mise en ligne dans
// le HTML (outil-dev/dates-html.js), pour les robots : ce script les redessine
// de toute façon, donc aucune ne reste fausse le lendemain.
//
// ── Comment une page s'en sert ──────────────────────────────────────────────
//     <section data-dates-bloc>
//       ... titre de la section ...
//       <div class="dates-liste" data-dates="karting" data-dates-max="6"></div>
//     </section>
//
//   data-dates      une rubrique (karting, voiture, autre), qui prend aussi
//                   les événements affichés en plus dans cette rubrique
//                   (aussi_sur). Un autre mot est cherché dans le type.
//                   Vide : toutes les rubriques.
//   data-dates-max  nombre de dates au plus. 6 par défaut.
//   data-dates-vue  « une » : la première date en grand (page Événements).
//                   Rien : les cartes côte à côte.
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
  // Le dessin d'une carte et le choix des dates : date-carte.js, commun avec
  // la construction (outil-dev/dates-html.js, référencement point 8).
  var C = window.JBE_DATE_CARTE
  if (!C) return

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
  // À venir : pas encore commencé, ou pas encore fini pour un événement de
  // plusieurs jours (date_fin, fiche hub-evenements).
  var aVenir = 'or=(date_event.gte.' + iso + ',date_fin.gte.' + iso + ')'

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
    ? fetch(SB + 'events?visible_site=eq.false&essai=eq.false&' + aVenir +
        '&order=date_event.asc&limit=20&select=' + C.COLONNES,
        { headers: { apikey: H.headers.apikey, Authorization: 'Bearer ' + admin } })
        .then(function (r) { return r.ok ? r.json() : [] }).catch(function () { return [] })
    : Promise.resolve([])
  Promise.all([
    fetch(essai ? '/.netlify/functions/dates-essai'
                : SB + 'events?visible_site=eq.true&' + aVenir +
          '&order=date_event.asc&limit=60&select=' + C.COLONNES, essai ? {} : H)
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
      var pour = C.choisir(events, mot, max)
      if (!pour.length) {
        if (!el.children.length) {
          var vide = el.closest('[data-dates-bloc]')
          if (vide) vide.hidden = true
        } else total += 0.5
        continue
      }
      pour.forEach(function (e) { if (!e._cachee) affichees.push(e) })
      el.innerHTML = C.liste(pour, circuits, el.getAttribute('data-dates-vue'))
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
