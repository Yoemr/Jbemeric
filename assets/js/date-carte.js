// date-carte.js : une date de stage, en carte HTML et en Event schema.org.
//
// Un seul code pour deux lecteurs (11 décembre 2026, référencement point 8) :
//   - la page, par dates.js, qui redessine les dates à chaque visite ;
//   - la construction Netlify, par outil-dev/dates-html.js, qui écrit les
//     mêmes cartes dans le HTML à chaque mise en ligne. Un robot qui ne lance
//     pas le JavaScript (Bing, ChatGPT, les aperçus de lien) lit alors les
//     vraies dates au lieu des cartes d'exemple.
// Dans une page : window.JBE_DATE_CARTE. Dans Node : require().
;(function (racine) {
  var SITE = 'https://jbemeric.com'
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
  // Les rubriques (fiche hub-evenements, 12 décembre 2026). Une de plus est
  // une ligne ici et une valeur de la contrainte events_rubrique_connue.
  var RUBRIQUES = { karting: 'Karting', voiture: 'Voiture', autre: 'Hors catégorie' }

  // « du 16 au 31 janv. » pour un événement de plusieurs jours.
  function periode(e) {
    if (!e.date_fin || e.date_fin === e.date_event) return ''
    var a = new Date(e.date_event + 'T12:00:00'), b = new Date(e.date_fin + 'T12:00:00')
    return 'du ' + a.getDate() + (a.getMonth() === b.getMonth() ? '' : ' ' + MOIS[a.getMonth()]) +
      ' au ' + b.getDate() + ' ' + MOIS[b.getMonth()] + ' ' + b.getFullYear()
  }

  // Le bouton d'une date. Une date à prix se réserve ; un événement hors
  // catégorie sans prix mène à son lien, s'il en a un, sinon n'a pas de bouton.
  function bouton(e, d, lieu, contact) {
    if (!e.prix && e.rubrique === 'autre') {
      return e.lien_organisateur && /^https?:\/\//.test(e.lien_organisateur)
        ? '<a class="date-cta" href="' + ech(e.lien_organisateur) + '" target="_blank" rel="noopener">En savoir plus</a>'
        : ''
    }
    // data-reserver : boutique.js ouvre la fenêtre de paiement quand la
    // boutique est ouverte ; sinon le lien mène au formulaire de contact.
    return '<a class="date-cta" href="' + contact + '?sujet=' + sujet(e.type) + '"' +
      ' data-reserver="' + ech(e.id) + '" data-libelle="' + ech(e.type) + '" data-prix="' + Math.round(e.prix || 0) + '"' +
      ' data-quand="' + ech(JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear()) + '"' +
      ' data-lieu="' + ech(lieu) + '">Réserver</a>'
  }

  function carte(e, circuits) {
    var d = new Date(e.date_event + 'T12:00:00')
    var c = circuits[e.circuit_id] || {}
    // Un événement hors des circuits (salon, offre) porte son lieu en texte.
    var lieu = c.nom || e.lieu || ''
    // Un événement hors catégorie sans prix (salon, offre) ne se réserve pas :
    // pas de jauge, même si la colonne nb_places garde sa valeur par défaut.
    var sansPlaces = e.rubrique === 'autre' && !e.prix
    var places = (!sansPlaces && e.nb_places > 0) ? Math.max(0, e.nb_places - (e.nb_inscrits || 0)) : null
    var complet = places === 0
    var contact = (racine.ROUTES && racine.ROUTES.contact) || '/admin/legal/contact.html'
    var jauge = (e.nb_places > 0) ? Math.round(100 * Math.min(e.nb_places, e.nb_inscrits || 0) / e.nb_places) : null
    var photo = e.photo || c.photo || PHOTO_DEFAUT
    var credit = (!e.photo && c.photo && c.photo_credit) ? c.photo_credit : ''
    var peu = places !== null && places > 0 && places <= 2
    var rub = RUBRIQUES[e.rubrique] ? e.rubrique : ''
    var per = periode(e)
    return '<article class="date-carte' + (complet ? ' date-carte--complet' : '') + '" data-genre="' + genre(e.type) + '"' +
      (rub ? ' data-rubrique="' + rub + '"' : '') + '>' +
      '<div class="date-visuel">' +
        // L'étiquette de rubrique ne s'affiche que là où les rubriques se
        // mêlent (vue « À la une », dates.css).
        (rub ? '<span class="date-rubrique">' + RUBRIQUES[rub] + '</span>' : '') +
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
        (per ? '<span class="date-lieu">' + per + '</span>' : '') +
        (e.resume ? '<span class="date-resume">' + ech(e.resume) + '</span>' : '') +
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
          (complet ? '' : bouton(e, d, lieu, contact)) +
        '</div>' +
      '</div>' +
    '</article>'
  }

  // Les dates d'une liste [data-dates], puis le nombre maximum. La page et la
  // construction choisissent de même.
  //   data-dates=""         toutes les rubriques (la section « À la une »)
  //   data-dates="karting"  la rubrique karting, plus les événements d'une
  //                         autre rubrique affichés aussi en karting (aussi_sur)
  // Un mot qui n'est pas une rubrique est cherché dans le type, comme avant.
  function choisir(events, mot, max) {
    mot = (mot || '').toLowerCase()
    return events.filter(function (e) {
      if (!mot) return true
      if (RUBRIQUES[mot] && e.rubrique) return e.rubrique === mot || (e.aussi_sur || []).indexOf(mot) !== -1
      return (e.type || '').toLowerCase().indexOf(mot) !== -1
    }).slice(0, max || 6)
  }

  // Le contenu d'une liste, selon sa vue (data-dates-vue) :
  //   (rien)  les cartes côte à côte
  //   une     la première en grand, les suivantes en colonne à côté
  function liste(choix, circuits, vue) {
    var cartes = choix.map(function (e) { return carte(e, circuits) })
    if (vue === 'une') {
      return '<div class="une-grande">' + cartes[0] + '</div>' +
        (cartes.length > 1 ? '<div class="une-suite">' + cartes.slice(1).join('') + '</div>' : '')
    }
    return cartes.join('')
  }

  // Les colonnes que dates.js, dates-essai et dates-html demandent à la base.
  var COLONNES = 'id,date_event,date_fin,type,status,prix,nb_places,nb_inscrits,circuit_id,photo,rubrique,aussi_sur,lieu,lien_organisateur,resume'

  // Une date en Event schema.org (passe SEO du 11 décembre 2026).
  function evenement(e, circuits) {
    var c = circuits[e.circuit_id] || {}
    // « Circuit du Rove » donne « Le Rove », « Circuit de Trets » donne « Trets ».
    var ville = (c.nom || '').replace(/^Circuit\s+/i, '').replace(/^du\s+/i, 'Le ').replace(/^des\s+/i, 'Les ').replace(/^de la\s+/i, 'La ').replace(/^(de\s+|d')/i, '')
    var places = e.nb_places > 0 ? Math.max(0, e.nb_places - (e.nb_inscrits || 0)) : null
    var photo = e.photo || c.photo
    return {
      '@type': 'Event',
      name: (e.type || 'Stage de karting') + (c.nom ? ', ' + c.nom : ''),
      startDate: e.date_event,
      // Une journée finit le jour où elle commence ; un événement de plusieurs
      // jours, à sa date de fin.
      endDate: e.date_fin || e.date_event,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: { '@type': 'Place', name: c.nom || e.lieu || 'Circuit de karting',
        address: { '@type': 'PostalAddress', addressLocality: ville || undefined, addressRegion: c.region || undefined, addressCountry: 'FR' } },
      image: photo ? (/^https?:/.test(photo) ? photo : SITE + '/' + photo.replace(/^\//, '')) : SITE + '/assets/images/karting-enfant-circuit.jpg',
      description: (e.type || 'Stage de karting') + '. Stage encadré par Jean-Baptiste Emeric.',
      // En entier, et pas par renvoi @id : le renvoi vise un autre bloc
      // script, que l'outil de Google ne relie pas toujours (point 12).
      organizer: { '@type': 'Organization', name: 'JB EMERIC, école de karting', url: SITE + '/' },
      performer: { '@type': 'Person', name: 'Jean-Baptiste Emeric' },
      offers: e.prix > 0 ? {
        '@type': 'Offer', price: Number(e.prix), priceCurrency: 'EUR', url: SITE + '/academie.html#dates',
        availability: places === 0 ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      } : undefined,
    }
  }

  var api = { carte: carte, choisir: choisir, liste: liste, evenement: evenement, genre: genre, COLONNES: COLONNES }
  if (typeof module === 'object' && module.exports) module.exports = api
  else racine.JBE_DATE_CARTE = api
})(typeof window !== 'undefined' ? window : {})
