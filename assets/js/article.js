// article.js : la page d'un article du Paddock (paddock/article.html#<adresse>).
//
// Fiche docs/chantiers/2026-12-11-reecriture-articles.md. L'article vient de la
// table docs. La page fabrique d'elle-même, pour tout article :
//   - la tête (photo, fil d'Ariane, rubrique, titre, date, temps de lecture) ;
//   - le sommaire, à partir des intertitres h2 du texte ;
//   - les vidéos : <div class="art-video" data-youtube="ID"> montre la
//     miniature, le lecteur YouTube ne se charge qu'au clic ;
//   - « À lire aussi » : trois articles de la même rubrique ;
//   - ce que Google lit : Article, fil d'Ariane, et les questions fréquentes
//     (FAQPage) quand le texte a une <section class="art-faq">.
// JB connecté voit aussi un article caché : c'est ainsi qu'il relit un texte
// avant sa publication.
;(function () {
  var SB = 'https://fyaybxamuabawerqzuud.supabase.co/rest/v1/'
  var KEY = 'sb_publishable_9XPoYkZmVACEtI6UfPRhYg_3RAfWXFD'
  var SITE = 'https://jbemeric.com'
  var RUBRIQUES = {
    meca: 'Mécanique', elec: 'Électronique', chas: 'Châssis', data: 'Data', regl: 'Réglages',
    coaching: 'Conseils de pilotage', actu: 'Actualités', archives: 'Archives',
  }
  var R = window.ROUTES || {}
  var PADDOCK = R.paddock || '/paddock.html'
  var ARTICLES = '/paddock/articles.html'

  function ech(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }
  function texte(html) { var d = document.createElement('div'); d.innerHTML = html || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim() }
  // /paddock/articles/<adresse> (réécrit par _redirects), ou l'ancienne forme
  // paddock/article.html#<adresse>, ou ?slug=.
  function adresseDe() {
    var m = location.pathname.match(/\/paddock\/articles\/([^\/]+)\/?$/)
    if (m) return decodeURIComponent(m[1])
    var h = decodeURIComponent(location.hash.slice(1))
    return h || new URLSearchParams(location.search).get('slug') || ''
  }
  function lien(adresse) { return '/paddock/articles/' + encodeURIComponent(adresse) }
  function entetes() {
    var jeton = KEY
    try {
      var s = JSON.parse(localStorage.getItem('sb-fyaybxamuabawerqzuud-auth-token') || 'null')
      if (s && s.access_token && s.expires_at * 1000 > Date.now()) jeton = s.access_token
    } catch (e) {}
    return { headers: { apikey: KEY, Authorization: 'Bearer ' + jeton } }
  }
  function lire(chemin) {
    return fetch(SB + chemin, entetes()).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
  }
  function date(iso) { return iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '' }
  function absolue(src) { return !src ? '' : /^https?:/.test(src) ? src : SITE + '/' + src.replace(/^\//, '') }
  function sansAccents(t) { return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
  function meta(sel, attr, val) { var el = document.querySelector(sel); if (el && val) el.setAttribute(attr, val) }

  function erreur(msg) {
    document.getElementById('art-page').innerHTML = '<div class="art-erreur">' + ech(msg) +
      '<br><br><a href="' + ARTICLES + '">Tous les articles</a></div>'
  }

  function rendre(a) {
    var rub = RUBRIQUES[a.category] || 'Article'
    var lecture = Math.max(1, Math.round(texte(a.content).split(' ').length / 220))
    var url = SITE + lien(a.slug)
    var desc = (a.intro || texte(a.content)).slice(0, 155)

    document.title = (a.title || 'Article') + ' · JB EMERIC'
    meta('meta[name="description"]', 'content', desc)
    meta('meta[property="og:title"]', 'content', a.title)
    meta('meta[property="og:description"]', 'content', desc)
    meta('meta[property="og:image"]', 'content', absolue(a.image_url))
    meta('link[rel="canonical"]', 'href', url)

    var tete = a.image_url
      ? '<header class="art-tete"><img class="art-tete-img" src="' + ech(a.image_url) + '" alt="" fetchpriority="high">'
      : '<header class="art-tete art-tete--sans-photo">'
    var html = tete +
      '<div class="art-tete-txt">' +
        '<nav class="art-ariane" aria-label="Fil d\'Ariane"><a href="' + ech(PADDOCK) + '">Paddock</a><span>›</span><a href="' + ARTICLES + '">Articles</a><span>›</span><span>' + ech(rub) + '</span></nav>' +
        '<span class="art-badge">' + ech(rub) + '</span>' +
        '<h1 class="art-titre">' + ech(a.title) + '</h1>' +
        '<p class="art-meta"><span>Par <strong>JB EMERIC</strong></span>' + (a.published_at ? '<span>' + date(a.published_at) + '</span>' : '') + '<span>' + lecture + ' min de lecture</span>' +
          (a.visible === false ? '<span style="color:#FFCF00">Caché, visible par JB seulement</span>' : '') + '</p>' +
      '</div></header>' +
      '<div class="art-corps">' +
        '<article class="art-texte">' +
          '<div class="art-content">' + (a.content || '') + '</div>' +
        '</article>' +
        '<aside class="art-cote"><div class="art-cote-colle">' +
          '<details class="art-sommaire" id="art-sommaire" open><summary>Sommaire</summary><ol></ol></details>' +
          '<div class="art-auteur"><img src="assets/images/articles/jb-emeric-auteur.webp" width="52" height="52" alt="Jean-Baptiste Emeric">' +
            '<p><strong>Jean-Baptiste Emeric</strong>Pilote depuis 1986, moniteur de pilotage diplômé d\'État.</p></div>' +
        '</div></aside>' +
      '</div>' +
      '<section class="art-suite" id="art-suite" hidden><h2>À lire aussi</h2><div class="art-suite-grille"></div></section>'
    document.getElementById('art-page').innerHTML = html

    var contenu = document.querySelector('.art-content')
    // Le premier paragraphe d'un article réécrit sert de chapeau.
    // Sans texte, le résumé tient lieu de contenu.
    if (!texte(a.content) && a.intro) contenu.innerHTML = '<p>' + ech(a.intro) + '</p>'
    var premier = contenu.firstElementChild
    if (premier && premier.tagName === 'P') premier.classList.add('art-chapeau')

    offres(contenu, a)
    sommaire(contenu)
    videos(contenu)
    google(a, url, rub, contenu)
    voisins(a)
  }

  // Un intertitre sans id en reçoit un, tiré de son texte.
  function sommaire(contenu) {
    var bloc = document.getElementById('art-sommaire')
    var titres = [].slice.call(contenu.querySelectorAll('h2')).filter(function (h) { return !h.closest('.art-retenir') })
    if (titres.length < 3) { bloc.remove(); return }
    bloc.querySelector('ol').innerHTML = titres.map(function (h) {
      if (!h.id) h.id = sansAccents(h.textContent).slice(0, 60)
      return '<li><a href="#' + ech(h.id) + '" data-vers="' + ech(h.id) + '">' + ech(h.textContent) + '</a></li>'
    }).join('')
    // Avec l'ancienne adresse en #, un lien d'ancre changerait d'article.
    bloc.addEventListener('click', function (e) {
      var l = e.target.closest('[data-vers]')
      if (!l) return
      e.preventDefault()
      var cible = document.getElementById(l.getAttribute('data-vers'))
      if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (matchMedia('(max-width:900px)').matches) bloc.open = false
    })
    if (matchMedia('(max-width:900px)').matches) bloc.open = false
  }

  // « Progresser avec JB » : les offres de site-data.js (offres) dont la page
  // est ouverte au public. Démasquer une page dans theme.css la fait apparaître
  // ici, dans tous les articles, sans toucher aux textes. Un article peut
  // placer le bloc et dire son sujet : <aside class="art-offres"
  // data-pour="karting"></aside>. Sinon le bloc se pose avant les questions
  // fréquentes, ou à la fin, pour la voiture et le karting.
  function offres(contenu, a) {
    contenu.querySelectorAll('.art-cta').forEach(function (x) { x.remove() })
    var place = contenu.querySelector('.art-offres')
    if (!place) {
      place = document.createElement('aside')
      place.className = 'art-offres'
      var faq = contenu.querySelector('.art-faq')
      faq ? contenu.insertBefore(place, faq) : contenu.appendChild(place)
    }
    var pour = (place.getAttribute('data-pour') || 'voiture karting').split(/[\s,]+/)
    var liste = ((window.JBEMERIC_DATA || {}).offres || []).filter(function (o) {
      return R[o.route] && !(R.masquee && R.masquee(o.route)) &&
        o.pour.some(function (p) { return pour.indexOf(p) !== -1 })
    }).slice(0, 3)
    var boutons = liste.map(function (o, i) {
      return '<a class="art-cta-btn' + (i ? ' art-cta-btn--ligne' : '') + '" href="' + ech(R[o.route] + (o.ancre || '')) + '">' + ech(o.titre) + '</a>'
    })
    if (R.contact && !(R.masquee && R.masquee('contact'))) boutons.push('<a class="art-cta-btn art-cta-btn--ligne" href="' + ech(R.contact) + '">Contacter JB</a>')
    if (!boutons.length) { place.remove(); return }
    place.className = 'art-cta'
    place.innerHTML = '<p class="art-cta-titre">Progresser avec JB</p>' +
      (liste.length ? '<p>' + liste.map(function (o) { return ech(o.texte) }).join(' ') + '</p>' : '<p>Une question sur le pilotage ? JB vous répond.</p>') +
      '<p>' + boutons.join(' ') + '</p>'
  }

  function videos(contenu) {
    contenu.querySelectorAll('.art-video[data-youtube]').forEach(function (v) {
      var id = v.getAttribute('data-youtube').replace(/[^\w-]/g, '')
      var titre = v.getAttribute('data-titre') || 'Vidéo'
      v.innerHTML = '<button type="button" aria-label="Lire la vidéo : ' + ech(titre) + '">' +
        '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy"><span aria-hidden="true">▶</span></button>'
      v.querySelector('button').addEventListener('click', function () {
        v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1" title="' + ech(titre) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
      })
    })
  }

  function google(a, url, rub, contenu) {
    var D = window.JBE_DONNEES
    if (!D || !D.poser) return
    var graphe = [{
      '@type': 'Article', headline: a.title, description: (a.intro || '').slice(0, 155),
      image: a.image_url ? [absolue(a.image_url)] : undefined,
      datePublished: a.published_at || undefined, dateModified: a.updated_at || undefined,
      author: D.jb, publisher: D.ecole, mainEntityOfPage: url, articleSection: rub, inLanguage: 'fr-FR',
    }, {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Paddock', item: SITE + '/paddock.html' },
        { '@type': 'ListItem', position: 2, name: 'Articles', item: SITE + ARTICLES },
        { '@type': 'ListItem', position: 3, name: a.title, item: url },
      ],
    }]
    var questions = [].slice.call(contenu.querySelectorAll('.art-faq details')).map(function (d) {
      var q = d.querySelector('summary')
      var rep = d.cloneNode(true); rep.querySelector('summary').remove()
      return q ? { '@type': 'Question', name: q.textContent.trim(), acceptedAnswer: { '@type': 'Answer', text: rep.textContent.trim() } } : null
    }).filter(Boolean)
    if (questions.length) graphe.push({ '@type': 'FAQPage', mainEntity: questions })
    D.poser('article', { '@context': 'https://schema.org', '@graph': graphe })
  }

  function voisins(a) {
    lire('docs?visible=eq.true&slug=not.is.null&slug=neq.' + encodeURIComponent(a.slug) +
      '&category=eq.' + encodeURIComponent(a.category || 'coaching') +
      '&order=published_at.desc.nullslast&limit=3&select=slug,title,category,image_url')
      .then(function (l) {
        if (!l.length) return
        var s = document.getElementById('art-suite')
        s.querySelector('.art-suite-grille').innerHTML = l.map(function (x) {
          return '<a class="art-carte" href="' + lien(x.slug) + '">' +
            '<div class="art-carte-img"' + (x.image_url ? ' style="background-image:url(\'' + ech(x.image_url) + '\')"' : '') + '></div>' +
            '<div class="art-carte-txt"><span>' + ech(RUBRIQUES[x.category] || 'Article') + '</span><strong>' + ech(x.title) + '</strong></div></a>'
        }).join('')
        s.hidden = false
      })
      .catch(function () {})
  }

  function charger() {
    var adresse = adresseDe()
    if (!adresse) return erreur('Aucun article demandé.')
    lire('docs?slug=eq.' + encodeURIComponent(adresse) + '&limit=1&select=*')
      .then(function (l) { if (!l.length) return erreur('Article introuvable.'); rendre(l[0]); scrollTo(0, 0) })
      .catch(function (e) { erreur('L\'article n\'a pas pu être chargé.') })
  }
  // Un lien « À lire aussi » ne change que le # : on recharge l'article.
  addEventListener('hashchange', function () {
    var h = location.hash.slice(1)
    if (h && !/\/paddock\/articles\//.test(location.pathname) && !document.getElementById(h)) charger()
  })
  charger()
})()
