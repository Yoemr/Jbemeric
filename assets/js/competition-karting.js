// Page Compétition karting : la tour des programmes et la mise à l'échelle.
// Fiche docs/chantiers/2026-12-06-page-competition-karting.md.
// Les offres et les prix sont provisoires : à confirmer par JB (tâche 11).
(function () {
  var racine = document.getElementById('ck')
  if (!racine) return

  // Dessinée sur 1440 px : entre 700 et 1440 px de large, on réduit le bloc
  // de la page (pas la barre de menu ni le pied de page).
  function echelle() {
    var w = window.innerWidth
    racine.style.zoom = (w > 700 && w < 1440) ? String(w / 1440) : ''
  }
  window.addEventListener('resize', echelle)
  echelle()

  var DEVIS = '/admin/legal/contact.html?sujet=competition'
  var PROGRAMMES = [
    { t: "Vous voulez courir à haut niveau, sans avoir de kart ni d'équipe. JB vous trouve un team et un kart, et vous suit toute la saison.",
      p: 'SUR DOSSIER', s: 'CHAMPIONNATS À CONFIRMER PAR JB', b: 'Présenter son dossier' },
    { t: 'Vous avez déjà votre kart. JB vient avec vous le jour de la course : il regarde vos trajectoires, vous aide pour les réglages et fait le point après chaque session.',
      p: 'SUR DEVIS', s: 'JOURNÉE · WEEK-END · SAISON', b: 'Demander un devis' },
    { t: "Vous sortez de l'Académie et vous voulez passer à la course. On travaille ensemble toute l'année : 12 stages, d'abord en 4 temps, puis en 2 temps.",
      p: 'SUR DEVIS', s: "PROGRAMME À L'ANNÉE", b: 'Demander un devis' },
    { t: 'Un briefing, puis cinq sessions chronométrées. JB se place dans les virages et vous corrige entre chaque session.',
      p: '<span class="duo"><span>340 €<small>KART 4 TEMPS</small></span><span>540 €<small>KART 2 TEMPS · + LICENCE 32 €</small></span></span>',
      s: '', b: 'Réserver une séance' }
  ]

  var lignes = racine.querySelectorAll('.ligne')
  var detail = document.getElementById('detail')

  function voir(i) {
    lignes.forEach(function (l) {
      var actif = +l.dataset.i === i
      l.classList.toggle('on', actif)
      l.setAttribute('aria-pressed', actif ? 'true' : 'false')
    })
    var d = PROGRAMMES[i]
    detail.innerHTML = '<p>' + d.t + '</p>' +
      '<div class="detail-cote"><div class="prix">' + d.p + (d.s ? '<small>' + d.s + '</small>' : '') + '</div>' +
      '<a class="btn" href="' + DEVIS + '">' + d.b + '</a></div>'
  }

  lignes.forEach(function (l) {
    l.addEventListener('click', function () { voir(+l.dataset.i) })
    l.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); voir(+l.dataset.i) }
    })
  })
  voir(0)
})()
