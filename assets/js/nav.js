/**
 * nav.js : JB EMERIC
 * Injecte la nav et le burger mobile dans chaque page.
 * Marque automatiquement le bon item "active" selon l'URL.
 */
(function() {

  // ── Logo SVG ────────────────────────────────────────────────────
  // Le logo officiel de JB (bandeau jaune de 2015), demandé par JB le
  // 12 novembre 2026. Version web allégée : 720 px, 10 Ko, depuis l'original
  // haute définition rangé à côté. L'ancien logo à trois barres est gardé
  // dans assets/images/LOGO/logo-trois-barres.svg.
  var LOGO_SVG = '<img class="nav-logo-img" src="/assets/images/LOGO/logo-jb-emeric-web.png" alt="JB EMERIC" width="219" height="28">'

  // ── Routes (source unique : routes.js) ──────────────────────────
  var R = window.ROUTES || {}

  // ── Items de navigation ─────────────────────────────────────────
  var NAV_ITEMS = [
    { type:'link', href:R.index,    key:'index',    label:'Accueil' },
    { type:'sub',  href:R.academie, key:'academie', label:'Acad&eacute;mie',
      subs:[
        { href:R.academie + '#enfant', route:'academie', label:'Karting enfant' },
        { href:R.academie + '#adulte', route:'academie', label:'Karting adulte' },
        { href:R.competitionKarting, route:'competitionKarting', label:'Comp&eacute;tition karting' },
        { href:R.competition,   route:'competition',   label:'Vers la Comp&eacute;tition' },
      ]
    },
    // Les offres de groupe et les courses, 13 octobre 2026 (D-209). Groupes
    // n'a pas de page à lui : un clic sur ordinateur mène à la première.
    { type:'sub',  href:R.groupes, key:'groupes', label:'Groupes',
      subs:[
        { href:R.groupes + '#entreprises', route:'groupes', label:'Entreprises et CE' },
        { href:R.groupes + '#colonies',    route:'groupes', label:'Colonies et centres de loisirs' },
      ]
    },
    { type:'link', href:R.courses, key:'courses', label:'Courses' },
    // Le palmarès vend l'homme : une entrée à lui, hors du Paddock, depuis le
    // 13 octobre 2026 (D-207). Il restait invisible avec le Paddock masqué.
    { type:'link', href:R.palmares, key:'palmares', label:'Palmar&egrave;s' },
    { type:'link', href:R.coaching, key:'coaching', label:'Coaching' },
    // Les trois anciennes entrees, « Stages voiture », « Track-Days » et
    // « Nos voitures », visaient des sections retirees le 9 aout 2026 avec le
    // reste du modele d'avant. Le menu ne renvoie plus que vers la page, qui
    // portera une entree par section d'evenements a mesure qu'elles arrivent.
    { type:'link', href:R.evenements, key:'evenements', label:'&Eacute;v&eacute;nements' },
    { type:'sub',  href:R.paddock,  key:'paddock',  label:'Paddock',
      subs:[
        { href:R.paddock + '#blog',   route:'paddock',  label:'Biblioth&egrave;que tech.' },
        { href:R.paddock + '#forum',  route:'paddock',  label:'Forum pilotes' },
        { href:R.paddock + '#media',  route:'paddock',  label:'Cha&icirc;ne YouTube' },
        { href:R.paddock + '#une',    route:'paddock',  label:'&Agrave; la une' },
      ]
    },
  ]

  // ── L'ancien site (29 novembre 2026) ─────────────────────────────
  // Une entrée dont routes.js connaît l'équivalent WordPress y mène, avec
  // sa flèche, et perd ses sous-entrées : elles visaient des sections de la
  // page neuve, qui n'existent pas sur l'ancien site.
  NAV_ITEMS.forEach(function (item) {
    if (!R.lien) return
    var l = R.lien(item.key, item.label)
    if (!l.ancien) return
    item.type = 'link'; item.href = l.href; item.label = l.label; item.ancien = true
    delete item.subs
  })

  // ── Les pages masquées ne sont plus écrites (11 décembre 2026) ────
  // theme.css décide toujours ; ROUTES.masquee() le lui demande. Une entrée
  // qui mène à l'ancien site reste.
  if (R.masquee) {
    NAV_ITEMS = NAV_ITEMS.filter(function (item) { return item.ancien || !R.masquee(item.key) })
    NAV_ITEMS.forEach(function (item) {
      if (item.subs) item.subs = item.subs.filter(function (s) { return !R.masquee(s.route) })
    })
  }

  // ── Clé de route : c'est elle qui masque une entrée ──────────────
  // Une entrée dont la page est masquée disparaît par la règle de la
  // section 5 de theme.css. Rien n'est filtré ici, pour qu'il n'existe
  // qu'un seul endroit où décider de ce qui se montre. Une entrée qui mène
  // à l'ancien site porte data-ancien à la place : elle reste visible.
  function attrRoute(k) {
    if (!k) return ''
    return (R.ancien && R.ancien(k)) ? ' data-ancien="' + k + '"' : ' data-route="' + k + '"'
  }

  // ── Détecter la page active via ROUTES.matchCurrent ─────────────
  var current = R.matchCurrent && R.matchCurrent()
  // Les sous-pages académie mappent vers la clé parente 'academie'
  var activeKey = (current === 'competitionKarting' || current === 'competition') ? 'academie'
                : (current === 'groupes') ? 'groupes'
                : (current || '')

  // ── Construire les items desktop ────────────────────────────────
  function buildDesktopItems() {
    return NAV_ITEMS.map(function(item) {
      var isActive = item.key === activeKey
      if (item.type === 'link') {
        return '<a class="nav-tab' + (isActive ? ' active' : '') + '"' + attrRoute(item.key) + ' href="' + item.href + '">' + item.label + '</a>'
      }
      var subHtml = item.subs.map(function(s) {
        return '<a class="nav-sub-item"' + attrRoute(s.route) + ' href="' + s.href + '">' + s.label + '</a>'
      }).join('')
      // tabindex, role et Entrée : sans eux, la touche Tab sautait l'entrée
      // et son sous-menu (audit du 9 octobre 2026).
      return '<div class="nav-tab has-sub' + (isActive ? ' active' : '') + '"' + attrRoute(item.key) + ' tabindex="0" role="link" onclick="window.__jbeSousMenu(this,\'' + item.href + '\')" onkeydown="if(event.key===\'Enter\'){location.href=\'' + item.href + '\'}">' +
        item.label +
        '<div class="nav-sub">' + subHtml + '</div>' +
        '</div>'
    }).join('\n')
  }

  // ── Sous-menu au toucher ─────────────────────────────────────────
  // Sur tablette (barre complète, pas de burger, pas de survol), toucher
  // « Académie » naviguait tout de suite : Karting enfant et Karting adulte
  // n'étaient jamais atteints. Sans survol, le premier toucher ouvre le
  // sous-menu, le second navigue.
  function placerSousMenu(tab) {
    var sub = tab.querySelector('.nav-sub')
    if (!sub) return
    var rect = tab.getBoundingClientRect()
    sub.style.top  = (rect.bottom + 4) + 'px'
    sub.style.left = Math.max(8, rect.left + rect.width/2 - 90) + 'px'
  }
  window.__jbeSousMenu = function (tab, href) {
    var sansSurvol = window.matchMedia && window.matchMedia('(hover: none)').matches
    if (sansSurvol && !tab.classList.contains('ouvert')) {
      placerSousMenu(tab)
      tab.classList.add('ouvert')
      return
    }
    location.href = href
  }
  document.addEventListener('click', function (e) {
    var ouverts = document.querySelectorAll('.nav-tab.has-sub.ouvert')
    for (var i = 0; i < ouverts.length; i++) if (!ouverts[i].contains(e.target)) ouverts[i].classList.remove('ouvert')
  })

  // ── Construire les items mobile ──────────────────────────────────
  function buildMobileItems() {
    var items = []
    NAV_ITEMS.forEach(function(item) {
      var isActive = item.key === activeKey
      items.push('<a class="nav-tab' + (isActive ? ' active' : '') + '"' + attrRoute(item.key) + ' href="' + item.href + '">' + item.label + '</a>')
      if (item.subs) {
        item.subs.forEach(function(s) {
          if (!s.href.startsWith('http') && !s.href.includes('#')) {
            items.push('<a class="nav-tab"' + attrRoute(s.route || item.key) + ' href="' + s.href + '" style="opacity:.85;font-size:11px">&nbsp;&nbsp;' + s.label + '</a>')
          }
        })
      }
    })
    return items.join('\n')
  }

  // ── Icônes réseaux sociaux ──────────────────────────────────────
  var SOCIALS_HTML =
    '<a class="nav-social" href="' + R.youtube + '" target="_blank" rel="noopener" aria-label="YouTube">' +
      '<svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8ZM9.7 15.5V8.5l6.3 3.5-6.3 3.5Z"/></svg>' +
    '</a>' +
    '<a class="nav-social" href="' + R.instagram + '" target="_blank" rel="noopener" aria-label="Instagram">' +
      '<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.2.1 4.6 1.6 4.7 4.7.1 1.2.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.1-1.5 4.6-4.7 4.7-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1C4 21.2 2.5 19.8 2.4 16.6c-.1-1.2-.1-1.6-.1-4.8s0-3.6.1-4.8C2.5 3.8 4 2.3 7.2 2.2c1.2 0 1.6-.1 4.8-.1zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1.1 8.3 0 8.7 0 12c0 3.3 0 3.7.1 4.9.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9 0-3.3 0-3.7-.1-4.9C23.7 2.7 21.3.3 16.9.1 15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 12 5.8zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z"/></svg>' +
    '</a>' +
    '<a class="nav-social" href="' + R.facebook + '" target="_blank" rel="noopener" aria-label="Facebook">' +
      '<svg viewBox="0 0 24 24"><path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23.1 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.7.2 2.7.2v2.9h-1.5c-1.5 0-1.9.9-1.9 1.9v2.3h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1z"/></svg>' +
    '</a>'

  // ── Mon compte (fiche 2026-12-10-espace-compte-client) ─────────────
  // Une seule entrée, pour les familles comme pour JB : la page compte.html
  // connecte par un lien reçu par mail, et montre à JB le chemin du tableau
  // de bord. « Se connecter » et « S'inscrire » (page masquée) sont remplacés.
  var AUTH_HTML =
    '<div class="nav-auth">' +
      '<a class="nav-btn-signup nav-btn-compte" data-route="compte" href="' + R.compte + '">Mon compte</a>' +
    '</div>'

  // Le bouton de la barre (.nav-auth) n'apparaît qu'à partir de 700 px ; en
  // dessous, le menu mobile porte le même lien. Le live-editor remplace ce
  // bloc par « Déconnexion » quand JB est connecté en administrateur.
  var AUTH_MOBILE_HTML =
    '<div class="nav-mobile-auth">' +
      '<a class="mob-signup mob-compte" data-route="compte" href="' + R.compte + '">Mon compte</a>' +
    '</div>'

  // ── Injecter la nav ──────────────────────────────────────────────
  var navRoot = document.getElementById('nav-root')
  if (navRoot) {
    navRoot.innerHTML =
      '<button class="nav-burger" id="nav-burger" aria-label="Menu" aria-expanded="false" aria-controls="nav-mobile"><span></span><span></span><span></span></button>' +
      '<div class="nav-mobile" id="nav-mobile">' +
        buildMobileItems() +
        AUTH_MOBILE_HTML +
        '<div class="nav-mobile-socials">' +
          '<a href="' + R.youtube + '" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8ZM9.7 15.5V8.5l6.3 3.5-6.3 3.5Z"/></svg></a>' +
          '<a href="' + R.instagram + '" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.2.1 4.6 1.6 4.7 4.7.1 1.2.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.1-1.5 4.6-4.7 4.7-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1C4 21.2 2.5 19.8 2.4 16.6c-.1-1.2-.1-1.6-.1-4.8s0-3.6.1-4.8C2.5 3.8 4 2.3 7.2 2.2c1.2 0 1.6-.1 4.8-.1zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1.1 8.3 0 8.7 0 12c0 3.3 0 3.7.1 4.9.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9 0-3.3 0-3.7-.1-4.9C23.7 2.7 21.3.3 16.9.1 15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 12 5.8zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z"/></svg></a>' +
          '<a href="' + R.facebook + '" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23.1 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.7.2 2.7.2v2.9h-1.5c-1.5 0-1.9.9-1.9 1.9v2.3h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1z"/></svg></a>' +
        '</div>' +
      '</div>' +
      '<nav class="nav">' +
        '<a class="nav-logo" href="' + R.index + '">' + LOGO_SVG + '</a>' +
        '<div class="nav-tabs">' + buildDesktopItems() + '</div>' +
        '<div class="nav-socials">' + SOCIALS_HTML + '</div>' +
        AUTH_HTML +
      '</nav>'

    // Positionner les nav-sub via JS (position:fixed)
    var hasSubs = navRoot.querySelectorAll('.nav-tab.has-sub')
    hasSubs.forEach(function(tab) {
      tab.addEventListener('mouseenter', function() {
        var sub = tab.querySelector('.nav-sub')
        if (!sub) return
        var rect = tab.getBoundingClientRect()
        sub.style.top  = (rect.bottom + 4) + 'px'
        sub.style.left = Math.max(8, rect.left + rect.width/2 - 90) + 'px'
      })
    })

    // Burger logic
    var burger = document.getElementById('nav-burger')
    var mob    = document.getElementById('nav-mobile')
    // aria-expanded dit au lecteur d'écran si le menu est ouvert.
    function fermer() {
      mob.classList.remove('open')
      burger.classList.remove('open')
      burger.setAttribute('aria-expanded', 'false')
    }
    if (burger && mob) {
      burger.addEventListener('click', function() {
        var open = mob.classList.toggle('open')
        burger.classList.toggle('open', open)
        burger.setAttribute('aria-expanded', open ? 'true' : 'false')
      })

      // Fermer la nav mobile en cliquant ailleurs, ou avec Échap
      document.addEventListener('click', function(e) {
        if (!mob.contains(e.target) && !burger.contains(e.target)) fermer()
      })
      document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape' || !mob.classList.contains('open')) return
        fermer()
        burger.focus()
      })
    }
  }

})()
