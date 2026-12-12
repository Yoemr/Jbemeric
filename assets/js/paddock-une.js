// paddock-une.js : la une du Paddock, lue dans la base et sur la chaîne.
//
// Le prochain événement en grand, les trois suivants, les derniers sujets du
// forum, les dernières vidéos de la chaîne. Rien d'écrit à la main : une date
// passée disparaît d'elle-même.
//
// Transitoire pour les événements : la fiche docs/chantiers/2026-12-11-paddock.md
// prévoit un seul module « À la une », écrit par le chantier Événements, que
// cette page reprendra avec son habillage de journal.
(function () {
  var SB = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
  var KEY = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'
  var H = { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  var MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  var TAGS = { meca: 'Mécanique', elec: 'Électronique', chas: 'Châssis', data: 'Data', regl: 'Réglages', coaching: 'Coaching' }

  function ech(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }
  function lire(url, opts) {
    return fetch(url, opts).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
  }
  function el(id) { return document.getElementById(id) }
  // date_event est une date sans heure : la lire en heure locale.
  function jour(iso) { var p = String(iso).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]) }

  var auj = new Date()
  if (el('nl-date')) el('nl-date').textContent = auj.getDate() + ' ' + MOIS_LONG[auj.getMonth()] + ' ' + auj.getFullYear()
  var iso = auj.getFullYear() + '-' + String(auj.getMonth() + 1).padStart(2, '0') + '-' + String(auj.getDate()).padStart(2, '0')

  // ── Les événements ──────────────────────────────────────────────────────
  // Mêmes règles que dates.js : visibles, à venir, ni annulés ni clos. Les
  // circuits à part, la jointure renvoie une erreur 400.
  Promise.all([
    lire(SB + 'events?visible_site=eq.true&date_event=gte.' + iso +
      '&order=date_event.asc&limit=20&select=date_event,type,status,circuit_id,photo,slug', H),
    lire(SB + 'circuits?select=id,nom,photo', H).catch(function () { return [] })
  ]).then(function (res) {
    var evs = res[0].filter(function (e) { return !/annul|cancel|clos/i.test(e.status || '') })
    var circuits = {}
    res[1].forEach(function (c) { circuits[c.id] = c })
    var lieu = function (e) { return (circuits[e.circuit_id] || {}).nom || '' }
    var lien = function (e) { return e.slug ? '/evenements/' + encodeURIComponent(e.slug) : 'evenements.html' }

    var cal = el('une-cal-list')
    if (!evs.length) {
      if (el('une-title')) el('une-title').textContent = 'Les prochaines dates arrivent'
      if (el('une-day')) el('une-day').style.display = 'none'
      if (el('une-badge')) el('une-badge').textContent = 'Événements'
      if (el('une-lien')) el('une-lien').textContent = 'Voir les événements →'
      if (cal) cal.innerHTML = '<div class="nl-cal-sub">Aucune date publiée pour le moment.</div>'
      return
    }

    var e = evs[0], d = jour(e.date_event)
    if (el('une-day')) el('une-day').innerHTML = d.getDate() + '<span id="une-month">' + MOIS[d.getMonth()] + ' ' + d.getFullYear() + '</span>'
    if (el('une-title')) el('une-title').textContent = e.type || ''
    if (el('une-sub')) el('une-sub').textContent = lieu(e)
    if (el('une-lien')) el('une-lien').href = lien(e)
    var photo = e.photo || (circuits[e.circuit_id] || {}).photo
    if (photo && el('une-photo')) { el('une-photo').src = photo; el('une-photo').alt = (e.type || '') + ', ' + lieu(e) }

    if (cal) {
      var suite = evs.slice(1, 5)
      cal.innerHTML = suite.length ? suite.map(function (x) {
        var dx = jour(x.date_event)
        return '<a class="nl-cal-row" href="' + ech(lien(x)) + '" style="text-decoration:none">' +
          '<div class="nl-cal-date">' + dx.getDate() + '<span>' + MOIS[dx.getMonth()] + '</span></div>' +
          '<div class="nl-cal-info"><div class="nl-cal-title">' + ech(x.type) + '</div>' +
          '<div class="nl-cal-sub">' + ech(lieu(x)) + '</div></div></a>'
      }).join('') : '<div class="nl-cal-sub">Pas d\'autre date publiée pour le moment.</div>'
    }
  }).catch(function (err) {
    console.log('[Paddock une] événements', err.message)
    if (el('une-title')) el('une-title').textContent = 'Voir les événements'
    if (el('une-cal-list')) el('une-cal-list').innerHTML = ''
  })

  // ── Les derniers sujets du forum ────────────────────────────────────────
  lire(SB + 'forum_threads?visible=eq.true&order=updated_at.desc&limit=4&select=id,title,tag,author_name,reply_count', H)
    .then(function (sujets) {
      var liste = el('une-forum-list')
      if (!liste) return
      liste.innerHTML = sujets.length ? sujets.map(function (t) {
        var n = t.reply_count || 0
        return '<a class="nl-forum-row" href="#forum">' +
          '<span class="nl-forum-tag ' + ech(t.tag) + '">' + ech(TAGS[t.tag] || t.tag) + '</span>' +
          '<div class="nl-forum-title">' + ech(t.title) + '</div>' +
          '<div class="nl-forum-meta">' + ech(t.author_name || 'Anonyme') + ' · ' + n + ' réponse' + (n > 1 ? 's' : '') + '</div>' +
          '</a>'
      }).join('') : '<div class="nl-forum-meta">Aucun sujet. Lancez le premier.</div>'
    })
    .catch(function (err) { console.log('[Paddock une] forum', err.message) })

  // ── Les dernières vidéos de la chaîne ───────────────────────────────────
  // Sans réponse de la fonction, les vidéos écrites dans la page restent.
  lire('/.netlify/functions/videos-youtube?tout=1').then(function (d) {
    var v = (d && d.active && d.videos) || []
    if (!v.length) return
    var une = el('une-yt-list')
    if (une) {
      une.innerHTML = v.slice(0, parseInt(une.getAttribute('data-videos-max'), 10) || 2).map(function (x, i) {
        return '<a class="nl-yt-row" href="https://www.youtube.com/watch?v=' + ech(x.id) + '" target="_blank" rel="noopener"' + (i ? ' style="margin-top:6px"' : '') + '>' +
          '<div class="nl-yt-thumb"><img src="https://img.youtube.com/vi/' + ech(x.id) + '/mqdefault.jpg" alt="" loading="lazy"><div class="nl-yt-play">▶</div></div>' +
          '<div class="nl-yt-info"><div class="nl-yt-title">' + ech(x.titre) + '</div><div class="nl-yt-sub">@jbemeric</div></div></a>'
      }).join('')
    }
    var grille = el('yt-grille')
    if (grille) {
      grille.innerHTML = v.slice(0, 4).map(function (x, i) {
        return '<div class="yt-card' + (i ? '' : ' yt-feat') + '">' +
          '<div class="yt-thumb"><iframe src="https://www.youtube.com/embed/' + ech(x.id) + '" title="' + ech(x.titre) + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>' +
          '<div class="yt-info"><div class="yt-title">' + ech(x.titre) + '</div><div class="yt-meta"><span>JB EMERIC</span></div></div></div>'
      }).join('')
    }
  }).catch(function (err) { console.log('[Paddock une] vidéos', err.message) })
})()
