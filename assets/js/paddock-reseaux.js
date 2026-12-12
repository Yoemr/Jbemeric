// paddock-reseaux.js : la section « Réseaux » du Paddock, et la dernière
// publication dans « À la une ».
//
// Fiche docs/chantiers/2026-12-12-paddock-reseaux.md. Les comptes viennent de
// site-data.js (une carte par compte, avec son lien, toujours affichée). Les
// publications viennent de la fonction reseaux, qui ne rend que les comptes
// branchés : sans réponse, la section garde ses cartes, rien ne manque.
(function () {
  var R = (window.JBEMERIC_DATA || {}).reseaux || {}
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  var NOMS = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', linkedin: 'LinkedIn' }

  function ech(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }
  function date(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear() }
  function lienSur(url) { return /^https:\/\//.test(String(url || '')) ? url : '' }

  // Les comptes, dans l'ordre voulu par Yoan.
  var comptes = []
  if (R.instagram && R.instagram.url) comptes.push({ reseau: 'instagram', nom: R.instagram.handle, url: R.instagram.url })
  ;(R.facebook || []).forEach(function (f) { if (f.url) comptes.push({ reseau: 'facebook', nom: f.nom, url: f.url }) })
  if (R.tiktok && R.tiktok.url) comptes.push({ reseau: 'tiktok', nom: R.tiktok.handle, url: R.tiktok.url })
  if (R.linkedin && R.linkedin.url) comptes.push({ reseau: 'linkedin', nom: 'Jean-Baptiste Emeric', url: R.linkedin.url })

  var grille = document.getElementById('rs-grille')
  if (grille) {
    grille.innerHTML = comptes.map(function (c) {
      return '<a class="rs-carte rs-' + c.reseau + '" href="' + ech(c.url) + '" target="_blank" rel="noopener">' +
        '<span class="rs-reseau">' + NOMS[c.reseau] + '</span>' +
        '<span class="rs-nom">' + ech(c.nom) + '</span>' +
        '<span class="rs-suivre">Suivre →</span></a>'
    }).join('')
  }

  function carte(p) {
    var lien = lienSur(p.lien), image = lienSur(p.image)
    if (!lien) return ''
    return '<a class="rs-post rs-' + ech(p.reseau) + '" href="' + ech(lien) + '" target="_blank" rel="noopener">' +
      (image ? '<span class="rs-post-img"><img src="' + ech(image) + '" alt="" loading="lazy">' + (p.video ? '<span class="rs-play" aria-hidden="true">▶</span>' : '') + '</span>' : '') +
      '<span class="rs-post-corps">' +
      '<span class="rs-post-meta">' + NOMS[p.reseau] + ' · ' + date(p.date) + '</span>' +
      (p.texte ? '<span class="rs-post-texte">' + ech(p.texte) + '</span>' : '') +
      '</span></a>'
  }

  fetch('/api/reseaux').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() }).then(function (d) {
    var liste = (d && d.publications) || []
    if (!liste.length) return
    // La section : jusqu'à trois publications par réseau, les plus récentes.
    var vus = {}, fil = liste.filter(function (p) { vus[p.reseau] = (vus[p.reseau] || 0) + 1; return vus[p.reseau] <= 3 }).slice(0, 9)
    var el = document.getElementById('rs-fil')
    if (el) { el.innerHTML = fil.map(carte).join(''); el.hidden = false }
    // À la une : la toute dernière, tous réseaux confondus.
    var une = document.getElementById('une-reseau')
    if (une && carte(liste[0])) {
      une.innerHTML = '<div class="nl-cell-label">Sur les réseaux</div>' + carte(liste[0])
      une.hidden = false
    }
  }).catch(function () { /* les cartes des comptes restent */ })
})()
