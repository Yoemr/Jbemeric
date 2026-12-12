/**
 * routes.js : JB EMERIC
 * Source unique de vérité pour les URLs construites en JavaScript.
 * Modifier ce fichier = mise à jour automatique de nav, footer, sync-mirror.
 *
 * Convention : tous les chemins sont ABSOLUS (commencent par /).
 * Associé à <base href="/"> dans chaque HTML pour fonctionner à toute profondeur.
 *
 * PORTÉE RÉELLE, à ne pas surestimer. Ce fichier ne gouverne que ce qui est
 * assemblé par du JS. Un lien écrit directement dans une page HTML ne peut pas
 * le consulter, et c'est très bien ainsi : un lien statique reste lisible par
 * un moteur de recherche même si le JS ne s'exécute pas. La règle est donc :
 *
 *   - lien construit en JS  -> il DOIT passer par ROUTES
 *   - lien écrit dans le HTML -> chemin absolu final, jamais un ancien chemin
 *     rattrapé par _redirects
 *
 * Le 4 août 2026, sept liens de réseaux sociaux étaient écrits en dur dans
 * nav.js et footer.js alors que ROUTES les déclarait, et vingt-neuf liens de
 * pages visaient d'anciennes URLs. Voir 6.8 de docs/05-etat-des-lieux.md.
 */
(function() {
  var ROUTES = {
    // ── Hubs principaux (restent à la racine) ──────────────────────
    index:      '/',              // l'adresse canonique de l'accueil (11 decembre 2026)
    academie:   '/academie.html',
    coaching:   '/coaching.html',
    evenements: '/evenements.html',
    paddock:    '/paddock.html',

    // ── Académie ───────────────────────────────────────────────────
    // Karting enfant et adulte vivent dans l'Académie depuis le 30 novembre
    // 2026 (#enfant, #adulte). L'ancienne page adulte est devenue la page
    // Compétition karting.
    competitionKarting: '/academie/competition-karting.html',
    competition:'/academie/competition.html',

    // ── Groupes et courses (13 octobre 2026) ───────────────────────
    // Une seule page pour les groupes depuis le 30 novembre 2026 (fiche
    // pages-karting-trois-parcours) : entreprises en #entreprises, colonies en
    // #colonies. Les deux anciennes pages renvoient vers ces ancres.
    groupes:           '/groupes/karting-groupes.html',
    courses:           '/courses-karting.html',

    // ── Paddock ────────────────────────────────────────────────────
    palmares:   '/paddock/palmares.html',
    articles:   '/paddock/articles.html',
    article:    '/paddock/article.html',

    // ── Admin ──────────────────────────────────────────────────────
    compte:     '/compte.html',     // Mon compte des familles (10 décembre 2026)
    login:      '/admin/login.html',
    dashboard:  '/admin/dashboard.html',
    gestion:    '/admin/gestion.html',
    motDePasse: '/admin/mot-de-passe-oublie.html',

    // ── Légal ──────────────────────────────────────────────────────
    contact:       '/admin/legal/contact.html',
    mentionsLegales:'/admin/legal/mentions-legales.html',
    confidentialite:'/admin/legal/confidentialite.html',

    // ── Externes ───────────────────────────────────────────────────
    boutique:   'https://pilotage-jbemeric-marseille.fr',
    youtube:    'https://www.youtube.com/channel/UCMTQjYff8llakx2twVNH2SA',
    instagram:  'https://www.instagram.com/jbemeric.ecoledepilotage/',
    facebook:   'https://www.facebook.com/JBEMERIC.Since1989',
    tiktok:     'https://www.tiktok.com/@stagepilotagejbemeric',
  }

  // ── L'ancien site, en attendant les pages neuves ────────────────
  // Décision de Yoan du 29 novembre 2026 (fiche migration-jbemeric-com,
  // section 5). Une page masquée qui a un équivalent sur l'ancien WordPress
  // réapparaît dans le menu et le pied de page, marquée d'une flèche, et y
  // mène. Quand la page neuve est prête : la démasquer (theme.css section 5)
  // et retirer sa ligne ici. Un seul endroit par chantier.
  //
  // Depuis la bascule du domaine, l'ancien WordPress répond sur
  // ancien.jbemeric.com (même adresse dans la règle finale de _redirects).
  ROUTES.ANCIEN_SITE = 'https://ancien.jbemeric.com'
  // Clés entre guillemets : l'audit lit chaque ligne « cle: '/chemin' » de ce
  // fichier comme une route (contexte.js), et prendrait ces chemins pour ceux
  // des pages neuves.
  var ANCIEN = {
    'coaching':   '/coaching-video/',
    'evenements': '/calendrier/',
    'paddock':    '/blog/',
  }
  // Une page masquée par la section 5 de theme.css : le menu et le pied de
  // page n'écrivent plus ses liens (11 décembre 2026, référencement point 9).
  // Cachés par le style, ils restaient lus par Google, une vingtaine par page,
  // vers des pages en noindex. La décision reste dans theme.css, seul endroit :
  // on demande au navigateur si un lien de cette clé y serait caché.
  var _masquees = {}
  ROUTES.masquee = function (k) {
    if (!k || !document.body || !window.getComputedStyle) return false
    if (k in _masquees) return _masquees[k]
    var t = document.createElement('a')
    t.setAttribute('data-route', k)
    document.body.appendChild(t)
    var m = getComputedStyle(t).display === 'none'
    document.body.removeChild(t)
    return (_masquees[k] = m)
  }
  ROUTES.ancien = function (k) { return ANCIEN[k] ? ROUTES.ANCIEN_SITE + ANCIEN[k] : null }
  // Le lien d'une clé : la page neuve, ou l'ancien site avec sa flèche.
  // attr remplace data-route : une entrée qui mène à l'ancien site ne doit
  // pas être masquée par la règle de theme.css.
  ROUTES.lien = function (k, label) {
    var a = ROUTES.ancien(k)
    if (a) return { href: a, label: label + '&nbsp;&#8599;', attr: ' data-ancien="' + k + '"', ancien: true }
    return { href: ROUTES[k], label: label, attr: k ? ' data-route="' + k + '"' : '', ancien: false }
  }

  // Helper : identifier la page courante par son chemin
  // Retourne la clé (ex: 'karting') ou null
  //
  // La comparaison porte d'abord sur le chemin complet. Le nom de fichier seul
  // ne suffit pas : deux pages homonymes dans des dossiers différents auraient
  // la même clé, et un chemin en /dossier/ renvoyait à tort la clé 'index'.
  // Le repli sur le nom de fichier ne sert que si le chemin exact échoue.
  ROUTES.matchCurrent = function() {
    var path = window.location.pathname || '/'
    if (path === '/index.html') path = ROUTES.index

    function internes(cb) {
      for (var k in ROUTES) {
        if (typeof ROUTES[k] !== 'string') continue
        if (ROUTES[k].indexOf('http') === 0) continue
        var r = cb(k)
        if (r) return r
      }
      return null
    }

    var exact = internes(function(k) { return ROUTES[k] === path ? k : null })
    if (exact) return exact

    var file = path.split('/').pop()
    if (!file) return null
    return internes(function(k) { return ROUTES[k].split('/').pop() === file ? k : null })
  }

  // ── Grand écran : le seul endroit où il est défini ──────────────
  // Décision de Yoan du 6 août 2026 : pas de vidéo sur téléphone. La largeur
  // seule ne suffit pas : un téléphone tenu à l'horizontale fait 844 px de
  // large et chargeait les 45 Mo de l'accueil. La hauteur l'exclut.
  // Les vidéos YouTube n'en dépendent plus depuis le 13 octobre 2026 :
  // videos.js montre une miniature partout et ne pose le lecteur qu'au clic.
  // 450 px de haut depuis le 3 décembre 2026 (600 avant) : un portable dont
  // Windows agrandit l'affichage (125 ou 150 %) ou un navigateur zoomé
  // descendait sous 600 et perdait la vidéo, comme JB. Un téléphone à
  // l'horizontale reste sous 450 (430 au plus).
  ROUTES.GRAND_ECRAN = '(min-width: 700px) and (min-height: 450px)'
  // Vidéos de fond : le grand écran. Lu par hero-video.js et live-editor.js.
  // Jusqu'au 9 décembre 2026, un visiteur qui avait réduit les animations dans
  // son système gardait la photo. C'était le cas de l'ordinateur de JB :
  // Windows coupe les « effets d'animation » sur bien des postes sans que
  // personne l'ait demandé, et la vidéo ne se lançait nulle part chez lui.
  // Demande de Yoan ce jour-là : la vidéo se lance pour tout le monde.
  ROUTES.VIDEO_FOND = ROUTES.GRAND_ECRAN
  ROUTES.MOUVEMENT_REDUIT = '(prefers-reduced-motion: reduce)'

  window.ROUTES = ROUTES

  // ── Favicon centralisée (déclarée une seule fois) ───────────────
  var FAVICON = '/assets/favicon.svg'
  if (!document.querySelector('link[rel="icon"]')) {
    var l1 = document.createElement('link')
    l1.rel = 'icon'; l1.type = 'image/svg+xml'; l1.href = FAVICON
    document.head.appendChild(l1)
    var l2 = document.createElement('link')
    l2.rel = 'shortcut icon'; l2.href = FAVICON
    document.head.appendChild(l2)
  }

  // ── Fix <base href="/"> : les liens fragment-only (#anchor) doivent
  //    scroller dans la page courante, pas naviguer vers la racine.
  //    Depuis le 11 décembre 2026 (référencement point 14), une ancre peut
  //    aussi s'écrire avec le chemin de sa page (« academie.html#dates ») :
  //    c'est la forme qu'un robot lit juste. Un lien vers la page courante
  //    défile de la même façon, quelle que soit la forme de l'adresse
  //    (avec ou sans .html).
  function memePage(p) { return p.replace(/\.html$/, '').replace(/\/index$/, '/') }
  document.addEventListener('click', function(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="#"]')
    if (!a) return
    var href = a.getAttribute('href')
    if (!href) return
    if (href.charAt(0) !== '#') {
      var u
      try { u = new URL(a.href) } catch (err) { return }
      if (u.origin !== location.origin || memePage(u.pathname) !== memePage(location.pathname) || u.search !== location.search) return
      href = decodeURIComponent(u.hash)
    }
    if (href.length < 2) return
    var el = document.getElementById(href.slice(1))
    if (el) {
      e.preventDefault()
      var reduit = window.matchMedia && window.matchMedia(ROUTES.MOUVEMENT_REDUIT).matches
      el.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' })
      // Chemin complet : avec <base href="/">, un « #journee » seul devenait
      // « /#journee », et un rechargement ou un lien partagé menait à l'accueil.
      history.replaceState(null, '', location.pathname + location.search + href)
    }
  })
})()

