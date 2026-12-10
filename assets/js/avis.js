// avis.js : les avis du site, écrits une seule fois.
//
// ── Le principe, demandé par Yoan le 9 août 2026 ────────────────────────────
// « Header, menu, body, trip advisor, faq, footer. Hormis le texte du header
// rien n'a besoin d'être codé. Le fonctionnement est le même partout donc un
// seul code suffit, mais le contenu varie et s'adapte en fonction de la page. »
//
// C'est le jumeau de faq.js, à la lettre : même contrat, même filet, même
// vocabulaire de tags. Les deux blocs posent le même problème, ils reçoivent
// donc la même réponse plutôt que deux qui divergeront.
//
// ── Comment une page s'en sert ──────────────────────────────────────────────
//     <div class="jbe-avis" data-avis="coaching">
//       <div class="jbe-avis-in">
//         <div class="rubrik">Ce qu'ils disent</div>
//         <h2 class="sh">Avis <em>pilotes</em></h2>
//         <div class="avis-list">
//           ... les avis ecrits en dur restent ici ...
//         </div>
//         <div class="avis-lien"> ... </div>
//       </div>
//     </div>
//
// ── La différence avec la FAQ, et elle compte ───────────────────────────────
// Un avis sans tag vaut pour tout le site, et c'est le cas courant : « JB est
// compétent et sympathique » n'a aucune raison d'être rangé sous une page.
// Un avis tagué s'ajoute aux avis généraux sur les pages qu'il nomme.
//
// Une question de FAQ sans tag ne s'affiche nulle part, parce qu'une question
// est toujours la question de quelqu'un sur quelque chose. Les deux règles
// sont opposées, et c'est voulu.
//
// ── Abandonné le 29 novembre 2026 (D-222) : la page n'écrit plus aucun avis,
// le filet est le lien vers la fiche Google et le widget TripAdvisor. Le
// raisonnement d'origine, gardé pour mémoire :
// ── Pourquoi le HTML garde ses avis ─────────────────────────────────────────
// Deux raisons, une de plus que la FAQ. Le filet d'abord : si Supabase ne
// répond pas, le visiteur lit les avis d'avant plutôt qu'un trou. Le
// référencement ensuite : un avis rendu en JavaScript disparaît de ce que lit
// un moteur de recherche, et la preuve sociale est justement ce qu'on veut
// faire lire. Le HTML de la page reste donc la version que voit un robot.

(function () {
  var SB_URL = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
  var SB_KEY = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'

  function ech(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  // La note se rend en étoiles ici. JB saisit un chiffre de 1 à 5 dans la
  // fenêtre de gestion, il n'a pas à coller cinq caractères à la main.
  function etoiles(n) {
    var k = Math.max(1, Math.min(5, parseInt(n, 10) || 5))
    return new Array(k + 1).join('★')
  }

  function remplir(bloc, lignes) {
    var liste = bloc.querySelector('.avis-list')
    if (!liste) return
    liste.innerHTML = lignes.map(function (a) {
      return '<div class="av">' +
        '<div class="av-note">' + etoiles(a.note) + '</div>' +
        '<p class="av-texte">"' + ech(a.texte) + '"</p>' +
        '<div class="av-source">' + ech(a.auteur) +
          (a.contexte ? ' · ' + ech(a.contexte) : '') +
        '</div>' +
      '</div>'
    }).join('')
  }

  // Le contrat est l'attribut, pas la classe : une page recopiée porterait le
  // même nom de conteneur sans que personne ait à tenir une liste de noms.
  // Un bloc masqué (data-route, section 5 de theme.css) ne demande rien à la
  // base : même garde que sync-mirror.js.
  var blocs = Array.prototype.filter.call(document.querySelectorAll('[data-avis]'),
    function (el) { return el.getClientRects().length })
  if (!blocs.length) return

  // ── Les vrais avis, en direct des plateformes ─────────────────────────────
  // Demande de Yoan, 12 novembre 2026 : « les vrais, pas de copier-coller ».
  // Un bloc qui porte data-avis-direct="google" affiche les avis que la
  // fonction avis-google lit chez Google, avec la note moyenne et un lien vers
  // chaque avis d'origine. data-avis-filtre="kart" ne garde que ceux qui
  // parlent de karting. Sans réponse, ou sans avis qui passe le filtre, le
  // bloc garde ce qu'il avait (avis de la base, ou cartes d'exemple).
  var SOURCES = { google: { nom: 'Google', fonction: 'avis-google' } }
  // Les règles nommées (data-avis-regle). « karting », règle de Yoan du
  // 9 décembre 2026 : les avis 4 et 5 étoiles, sauf ceux qui parlent d'une
  // voiture ou d'un circuit automobile. Elle remplace le filtre « kart », qui
  // n'en gardait que cinq.
  var AUTO = /voiture|v[ée]hicule|\bauto\b|\bmx5\b|m[ée]gane|\bclio\b|\b206\b|350z|robin hood|\bbmw\b|\bmini\b|porsche|formule|monoplace|\d+\s?cv\b|paul ricard|l[ée]denon|circuit du luc|\bspa\b|\bal[eè]s\b|sambuc|roulage libre|nogaro|magny/i
  var REGLES = {
    karting: function (a) { return (parseInt(a.note, 10) || 0) >= 4 && !AUTO.test(a.texte || '') }
  }
  // data-avis-defile="6" : six avis à l'écran, des flèches pour les suivants.
  function defiler(bloc, par) {
    var cartes = bloc.querySelectorAll('.avis-list > .av--direct')
    var nav = bloc.querySelector('.av-nav')
    var page = 0, pages = Math.ceil(cartes.length / par)
    function montrer() {
      for (var i = 0; i < cartes.length; i++) cartes[i].hidden = Math.floor(i / par) !== page
      if (!nav) return
      nav.querySelector('.av-compte').textContent = Math.min(cartes.length, (page + 1) * par) + ' sur ' + cartes.length
      var pts = nav.querySelector('.av-points')
      if (pts) pts.innerHTML = new Array(pages + 1).join('<span></span>')
      if (pts && pts.children[page]) pts.children[page].className = 'actif'
      nav.querySelector('.av-prec').disabled = page === 0
      nav.querySelector('.av-suiv').disabled = page >= pages - 1
    }
    if (nav && pages > 1) {
      nav.hidden = false
      nav.querySelector('.av-prec').addEventListener('click', function () { if (page > 0) { page--; montrer() } })
      nav.querySelector('.av-suiv').addEventListener('click', function () { if (page < pages - 1) { page++; montrer() } })
    }
    montrer()
  }
  // « barraco benoit » devient « Barraco Benoit » : Google rend le nom tel
  // que l'auteur l'a tapé.
  function nomPropre(n) {
    return String(n || '').replace(/(^|[\s-])(\S)/g, function (m, a, b) { return a + b.toUpperCase() })
  }
  function etoilesNote(n) { var k = Math.round(n || 0); return new Array(k + 1).join('★') + new Array(6 - k).join('☆') }
  Array.prototype.forEach.call(blocs, function (bloc) {
    var src = SOURCES[bloc.getAttribute('data-avis-direct')]
    if (!src) return
    fetch('/.netlify/functions/' + src.fonction)
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (d) {
        if (!d || !d.active || !d.avis) return
        var filtre = bloc.getAttribute('data-avis-filtre')
        var regle = REGLES[bloc.getAttribute('data-avis-regle')]
        var lot = filtre ? d.avis.filter(function (a) { return new RegExp(filtre, 'i').test(a.texte) }) : d.avis
        if (regle) lot = lot.filter(regle)
        if (!lot.length) return
        var liste = bloc.querySelector('.avis-list')
        if (!liste) return
        bloc.dataset.avisDirect = 'charge'
        // Les premiers avis seulement à l'ouverture, les autres derrière un
        // bouton, pour qu'une longue liste ne noie pas la page (3 décembre
        // 2026). data-avis-max règle le nombre, 6 par défaut. L'Académie et
        // l'accueil gardent le filtre karting (Yoan, 3 décembre).
        var defile = parseInt(bloc.getAttribute('data-avis-defile'), 10)
        var max = defile ? Infinity : (parseInt(bloc.getAttribute('data-avis-max'), 10) || 6)
        // En défilement, les avis les plus détaillés d'abord (maquette validée
        // le 6 décembre 2026) : une carte de trois mots ne dit rien du stage.
        if (defile) lot = lot.slice().sort(function (x, y) { return (y.texte || '').length - (x.texte || '').length })
        if (defile) liste.innerHTML = lot.map(function (a) {
          return '<article class="av av--direct av--carte">' +
            '<div class="av-haut"><span class="av-note" aria-label="' + ech(a.note) + ' sur 5">' + etoiles(a.note) + '</span><span class="av-guill" aria-hidden="true">«</span></div>' +
            '<p class="av-texte">"' + ech(a.texte) + '"</p>' +
            '<div class="av-pied"><span class="av-qui"><span class="av-nom">' + ech(nomPropre(a.auteur)) + '</span><span class="av-quand">' + ech(a.quand) + '</span></span>' +
              (a.lien ? '<a href="' + ech(a.lien) + '" target="_blank" rel="noopener">Voir sur ' + src.nom + ' →</a>' : '') +
            '</div></article>'
        }).join('')
        else liste.innerHTML = lot.map(function (a, i) {
          return '<div class="av av--direct' + (i >= max ? ' av--plus' : '') + '">' +
            '<div class="av-note" aria-label="' + ech(a.note) + ' sur 5">' + etoiles(a.note) + '</div>' +
            '<p class="av-texte">"' + ech(a.texte) + '"</p>' +
            '<div class="av-source">' + ech(a.auteur) + ' · ' + ech(a.quand) +
              (a.lien ? ' · <a href="' + ech(a.lien) + '" target="_blank" rel="noopener">voir sur ' + src.nom + '</a>' : '') +
            '</div></div>'
        }).join('')
        // Le widget TripAdvisor prend place comme une carte de plus, à la
        // suite des avis Google (demande de Yoan, 3 décembre 2026). Il reste
        // sous la liste tant que Google ne répond pas.
        var ta = bloc.querySelector('.avis-ta')
        if (ta && !defile) { ta.classList.add('av', 'av--ta'); liste.appendChild(ta) }
        if (defile) defiler(bloc, defile)
        if (lot.length > max && !bloc.querySelector('.avis-plus')) {
          var reste = lot.length - max
          var bouton = document.createElement('button')
          bouton.type = 'button'
          bouton.className = 'avis-plus'
          bouton.textContent = 'Afficher les ' + reste + ' autres avis'
          bouton.addEventListener('click', function () {
            bloc.classList.add('avis--tout')
            bouton.remove()
          })
          liste.parentNode.insertBefore(bouton, liste.nextSibling)
        }
        var score = bloc.querySelector('[data-avis-score]')
        if (score) {
          score.querySelector('.av-score-note').textContent = (Math.round(d.note * 10) / 10).toFixed(1).replace('.', ',')
          score.querySelector('.av-score-nb').textContent = d.nombre + ' avis ' + src.nom
          score.hidden = false
          var tous = bloc.querySelector('[data-avis-tous]')
          if (tous && d.lien) tous.href = d.lien
          return
        }
        var resume = bloc.querySelector('.avis-resume')
        if (!resume) { resume = document.createElement('p'); resume.className = 'avis-resume'; liste.parentNode.insertBefore(resume, liste) }
        resume.hidden = false
        // Google rend la note en flottant (4.699999809265137) : un chiffre après la virgule.
        resume.innerHTML = '<strong>' + (Math.round(d.note * 10) / 10).toFixed(1).replace('.', ',') + '</strong> ' + etoilesNote(d.note) +
          ' · ' + d.nombre + ' avis ' + src.nom +
          (d.lien ? ' · <a href="' + ech(d.lien) + '" target="_blank" rel="noopener">tous les avis</a>' : '')
      })
      .catch(function () { /* Google injoignable : le bloc garde ses avis */ })
  })

  var tags = []
  var parTag = {}
  for (var j = 0; j < blocs.length; j++) {
    var t = blocs[j].getAttribute('data-avis') || ''
    if (!parTag[t]) { parTag[t] = []; tags.push(t) }
    parTag[t].push(blocs[j])
  }

  // Une seule requête pour toute la page, et le tri des tags se fait ici.
  //
  // La FAQ, elle, filtre côté serveur avec « tags=ov.{...} ». Le besoin n'est
  // pas le même : ici il faut « les avis sans tag, PLUS ceux qui nomment cette
  // page », soit deux conditions à combiner. PostgREST sait le faire, mais
  // avec des accolades imbriquées dans un « or=() » que ce poste ne peut pas
  // éprouver contre la vraie base. Le tri tient en trois lignes dans la page
  // et il est éprouvé par un parcours : c'est le choix sûr.
  //
  // Si la table dépassait un jour la centaine d'avis, il faudra revenir ici.
  fetch(SB_URL + 'avis?visible=eq.true&order=ordre.asc&select=auteur,contexte,texte,note,tags,ordre',
        { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
    .then(function (lignes) {
      if (!lignes || !lignes.length) return          // le filet reste en place
      for (var t in parTag) {
        var pour = lignes.filter(function (a) {
          var ses = a.tags || []
          return !ses.length || ses.indexOf(t) !== -1
        })
        // data-avis-tague : le bloc ne prend que les avis qui portent son tag.
        // L'Académie et l'accueil attendent des avis karting ; les avis sans
        // tag en base racontent des journées en voiture (6 novembre 2026).
        var tagues = lignes.filter(function (a) { return (a.tags || []).indexOf(t) !== -1 })
        for (var k = 0; k < parTag[t].length; k++) {
          var lot = parTag[t][k].hasAttribute('data-avis-tague') ? tagues : pour
          if (parTag[t][k].dataset.avisDirect === 'charge') continue   // les vrais avis en direct priment
          if (lot.length) remplir(parTag[t][k], lot)   // sinon le filet reste
        }
      }
    })
    .catch(function () { /* le HTML de la page fait office de filet */ })
})()
