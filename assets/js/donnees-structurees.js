// donnees-structurees.js : ce que Google lit sur l'école, sur JB et sur les
// dates de stage (schema.org, en JSON-LD).
//
// Passe SEO du 11 décembre 2026 (fiche docs/chantiers/2026-12-11-passe-seo.md).
// Une seule source pour les faits : window.JBEMERIC_DATA (site-data.js).
// Google lit ces blocs même posés par un script, comme le reste du site.
//
//   - partout où le script est chargé : l'école (SportsActivityLocation) et
//     Jean-Baptiste Emeric (Person) ;
//   - sur une page intérieure : le fil d'Ariane (BreadcrumbList) ;
//   - quand dates.js a affiché des dates : une entrée Event par date
//     (window.JBE_DONNEES.dates, appelée par dates.js).
;(function () {
  var SITE = 'https://jbemeric.com'
  var D = window.JBEMERIC_DATA || {}
  var id = D.identite || {}
  var r = D.reseaux || {}

  function poser(cle, objet) {
    var ancien = document.querySelector('script[data-ld="' + cle + '"]')
    if (ancien) ancien.remove()
    var s = document.createElement('script')
    s.type = 'application/ld+json'
    s.setAttribute('data-ld', cle)
    s.textContent = JSON.stringify(objet)
    document.head.appendChild(s)
  }

  function liens() {
    var l = []
    if (r.google && r.google.url) l.push(r.google.url)
    ;(r.facebook || []).forEach(function (f) { if (f && f.url) l.push(f.url) })
    if (r.instagram && r.instagram.handle) l.push('https://www.instagram.com/' + r.instagram.handle.replace(/^@/, '') + '/')
    if (r.youtube && r.youtube.handle) l.push('https://www.youtube.com/' + r.youtube.handle)
    if (r.tiktok && r.tiktok.handle) l.push('https://www.tiktok.com/' + r.tiktok.handle)
    if (r.tripadvisor && r.tripadvisor.url) l.push(r.tripadvisor.url)
    return l
  }

  // « 475 Chemin du Bon Civet, 13400 Aubagne » en adresse postale.
  function adresse() {
    var m = /^(.*),\s*(\d{5})\s+(.+)$/.exec(id.adresse || '')
    return m ? { '@type': 'PostalAddress', streetAddress: m[1], postalCode: m[2], addressLocality: m[3], addressCountry: 'FR' } : undefined
  }

  var JB = {
    '@type': 'Person', '@id': SITE + '/#jb',
    name: id.nom || 'Jean-Baptiste Emeric',
    jobTitle: 'Moniteur de pilotage diplômé d\'État (BPJEPS)',
    award: 'Volant Palmyr 1987',
    url: SITE + '/paddock/palmares.html',
    sameAs: r.linkedin && r.linkedin.url ? [r.linkedin.url] : undefined,
  }
  var ECOLE = {
    '@type': 'SportsActivityLocation', '@id': SITE + '/#ecole',
    name: 'JB EMERIC, école de karting',
    description: 'Stages de karting enfant dès 7 ans et adulte, encadrés par Jean-Baptiste Emeric, sur les circuits de Trets, du Rove et de Brignoles.',
    url: SITE + '/',
    telephone: id.tel ? '+33' + id.tel.replace(/\D/g, '').replace(/^0/, '') : undefined,
    email: id.email,
    address: adresse(),
    openingHoursSpecification: id.horaires ? { '@type': 'OpeningHoursSpecification', dayOfWeek: id.horaires.jours, opens: id.horaires.de, closes: id.horaires.a } : undefined,
    logo: SITE + '/assets/images/LOGO/icone-512.png',
    image: SITE + '/assets/images/karting-enfant-circuit.jpg',
    foundingDate: id.ecole ? String(id.ecole) : undefined,
    founder: { '@id': SITE + '/#jb' },
    sameAs: liens(),
  }
  poser('ecole', { '@context': 'https://schema.org', '@graph': [ECOLE, JB] })

  // Le fil d'Ariane des pages intérieures.
  var FIL = {
    '/academie.html': 'Académie',
    '/paddock/palmares.html': 'Palmarès',
    '/groupes/karting-groupes.html': 'Karting en groupe',
    '/admin/legal/contact.html': 'Contact',
    '/admin/legal/mentions-legales.html': 'Mentions légales',
    '/admin/legal/confidentialite.html': 'Confidentialité',
  }
  var nom = FIL[location.pathname]
  if (nom) poser('fil', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: nom, item: SITE + location.pathname },
  ] })

  // Une entrée Event par date de stage affichée (le dessin de l'Event est
  // dans date-carte.js, commun avec la construction). events : les lignes de
  // la table events ; circuits : { id: { nom, photo, region } }.
  function dates(events, circuits) {
    var C = window.JBE_DATE_CARTE
    if (!C) return
    var vus = {}
    var liste = (events || []).filter(function (e) { if (vus[e.id]) return false; vus[e.id] = 1; return e.date_event }).map(function (e) {
      return C.evenement(e, circuits)
    })
    if (liste.length) poser('dates', { '@context': 'https://schema.org', '@graph': liste })
  }

  // poser : pour les pages qui décrivent elles-mêmes leur contenu (un article
  // du Paddock : Article, FAQPage, fil d'Ariane), avec JB et l'école par leur @id.
  window.JBE_DONNEES = { dates: dates, poser: poser, site: SITE, jb: { '@id': SITE + '/#jb' }, ecole: { '@id': SITE + '/#ecole' } }
})()
