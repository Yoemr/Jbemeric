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

  // Une entrée Event par date de stage affichée. events : les lignes de la
  // table events ; circuits : { id: { nom, photo } }.
  function dates(events, circuits) {
    var vus = {}
    var liste = (events || []).filter(function (e) { if (vus[e.id]) return false; vus[e.id] = 1; return e.date_event }).map(function (e) {
      var c = circuits[e.circuit_id] || {}
      // « Circuit du Rove » donne « Le Rove », « Circuit de Trets » donne « Trets ».
      var ville = (c.nom || '').replace(/^Circuit\s+/i, '').replace(/^du\s+/i, 'Le ').replace(/^des\s+/i, 'Les ').replace(/^de la\s+/i, 'La ').replace(/^(de\s+|d')/i, '')
      var places = e.nb_places > 0 ? Math.max(0, e.nb_places - (e.nb_inscrits || 0)) : null
      var photo = e.photo || c.photo
      return {
        '@type': 'Event',
        name: (e.type || 'Stage de karting') + (c.nom ? ', ' + c.nom : ''),
        startDate: e.date_event,
        // Une journée : elle finit le jour où elle commence.
        endDate: e.date_event,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: c.nom || 'Circuit de karting',
          address: { '@type': 'PostalAddress', addressLocality: ville || undefined, addressRegion: c.region || undefined, addressCountry: 'FR' } },
        image: photo ? (/^https?:/.test(photo) ? photo : SITE + '/' + photo.replace(/^\//, '')) : SITE + '/assets/images/karting-enfant-circuit.jpg',
        description: (e.type || 'Stage de karting') + '. Stage encadré par Jean-Baptiste Emeric.',
        // En entier, et pas par renvoi @id : le renvoi vise un autre bloc
        // script, que l'outil de Google ne relie pas toujours (point 12).
        organizer: { '@type': 'Organization', name: ECOLE.name, url: ECOLE.url },
        performer: { '@type': 'Person', name: JB.name },
        offers: e.prix > 0 ? {
          '@type': 'Offer', price: Number(e.prix), priceCurrency: 'EUR', url: SITE + '/academie.html#dates',
          availability: places === 0 ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
        } : undefined,
      }
    })
    if (liste.length) poser('dates', { '@context': 'https://schema.org', '@graph': liste })
  }

  window.JBE_DONNEES = { dates: dates }
})()
